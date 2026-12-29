import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

import type {
  ExportHandlerOptions,
  ExportOptions,
  ExportType,
} from "./type";

const CSV_BOM = "\uFEFF";

const getValue = <T>(
  row: T,
  column: ExportOptions<T>["columns"][number],
) => {
  if (column.value) {
    return column.value(row);
  }

  return (row as Record<string, unknown>)[column.key];
};

const formatPdfValue = (value: unknown) => {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value);
};

const formatFilenameDate = (date: Date | string) => {
  const resolved = typeof date === "string" ? new Date(date) : date;
  const day = resolved.getDate();
  const month = resolved.toLocaleString("en-US", { month: "short" });
  const year = resolved.getFullYear();

  return `${day}_${month}_${year}`;
};

const buildExportFilename = (
  name: string,
  fromDate?: Date | string,
  toDate?: Date | string,
) => {
  if (fromDate != null && toDate != null) {
    return `${name}-${formatFilenameDate(fromDate)}_to_${formatFilenameDate(toDate)}`;
  }

  return name;
};

const loadFont = async (pdf: jsPDF) => {
  const response = await fetch("/fonts/NotoSans-Regular.ttf");
  const buffer = await response.arrayBuffer();

  const binary = Array.from(new Uint8Array(buffer))
    .map((byte) => String.fromCharCode(byte))
    .join("");

  const base64 = btoa(binary);

  pdf.addFileToVFS("NotoSans-Regular.ttf", base64);
  pdf.addFont("NotoSans-Regular.ttf", "NotoSans", "normal");
  pdf.setFont("NotoSans");
};

const exportPdf = async <T>({
  filename,
  title = "Report",
  summary = [],
  columns,
  data,
}: ExportOptions<T>) => {
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  await loadFont(pdf);

  const pageWidth = pdf.internal.pageSize.getWidth();

  pdf.setFontSize(16);

  pdf.text(title, pageWidth / 2, 15, {
    align: "center",
  });

  let startY = 24;

  if (summary.length) {
    pdf.setFontSize(9);

    summary.forEach((item, index) => {
      const x = 15 + index * 55;

      pdf.text(`${item.label}: ${formatPdfValue(item.value)}`, x, startY);
    });

    startY += 8;
  }

  autoTable(pdf, {
    startY,

    head: [columns.map((column) => column.header)],

    body: data.map((row) =>
      columns.map((column) => formatPdfValue(getValue(row, column))),
    ),

    theme: "grid",

    styles: {
      font: "NotoSans",
      fontSize: 8,
      cellPadding: 3,
      textColor: [60, 60, 60],
      lineColor: [200, 200, 200],
      lineWidth: 0.2,
    },

    headStyles: {
      font: "NotoSans",
      fillColor: [0, 0, 0],
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: "normal",
    },

    alternateRowStyles: {
      fillColor: [248, 248, 248],
    },

    margin: {
      left: 10,
      right: 10,
    },
  });

  pdf.save(`${filename}.pdf`);
};

const escapeCsv = (value: unknown) => {
  const text = String(value ?? "");

  return `"${text.replace(/"/g, '""')}"`;
};

const exportCsv = <T>({ filename, columns, data }: ExportOptions<T>) => {
  const header = columns.map((column) => escapeCsv(column.header)).join(",");

  const rows = data.map((row) =>
    columns.map((column) => escapeCsv(getValue(row, column))).join(","),
  );

  const csv = [header, ...rows].join("\n");

  const blob = new Blob([CSV_BOM + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${filename}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};

const exportExcel = <T>({
  filename,
  title,
  summary = [],
  columns,
  data,
}: ExportOptions<T>) => {
  const rows: Record<string, unknown>[] = [];

  if (title) {
    rows.push({
      [columns[0]?.header ?? "Report"]: title,
    });
  }

  if (summary.length) {
    summary.forEach((item) => {
      rows.push({
        [item.label]: item.value,
      });
    });
  }

  if (title || summary.length) {
    rows.push({});
  }

  data.forEach((row) => {
    const item: Record<string, unknown> = {};

    columns.forEach((column) => {
      item[column.header] = getValue(row, column);
    });

    rows.push(item);
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

const exporters = {
  pdf: exportPdf,
  excel: exportExcel,
  csv: exportCsv,
};

const exportData = <T>(
  type: ExportType,
  { columns, data }: ExportHandlerOptions<T>,
) => {
  const exporter = exporters[type];

  if (!exporter) {
    throw new Error(`Unsupported export type: ${type}`);
  }

  return exporter({
    filename: "export",
    columns,
    data,
  });
};

export {
  buildExportFilename,
  exportCsv,
  exportData,
  exportExcel,
  exportPdf,
  exporters,
  formatPdfValue,
  getValue,
};
