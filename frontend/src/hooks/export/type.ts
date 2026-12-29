type ExportColumn<T> = {
  key: string;
  header: string;
  value?: (row: T) => unknown;
};

type ExportOptions<T> = {
  filename: string;
  columns: ExportColumn<T>[];
  data: T[];
  title?: string;
  summary?: ExportSummary[];
};

type ExportSummary = {
  label: string;
  value: string | number;
};

type ExportType = "pdf" | "excel" | "csv";

type ExportHandlerOptions<T> = {
  columns: ExportColumn<T>[];
  data: T[];
};

type UseExportOptions = {
  name: string;
  fromDate?: Date | string;
  toDate?: Date | string;
};

export type {
  ExportColumn,
  ExportHandlerOptions,
  ExportOptions,
  ExportSummary,
  ExportType,
  UseExportOptions,
};
