import { Section } from "@/ui";

import { useApi } from "@/hooks";
import { formatMonth } from "@/lib/formatter";
import { LodgementReportType } from "@/types/report";

import { ReportTable } from "./table";
import { ReportProps } from "./type";

const toPercent = (part: number, total: number) => `${((part / total) * 100).toFixed(1)}%`;

const LodgementReport = ({ query }: ReportProps) => {
  const { data, isLoading, isError } = useApi({ endpoint: "report.lodgements", query });
  const rows: LodgementReportType[] = data ?? [];

  return (
    <Section title="Lodgements per port and month">
      <ReportTable
        rows={rows}
        rowId={({ month, port }) => `${month} ${port.id}`}
        query={query}
        isLoading={isLoading}
        isError={isError}
        columns={[
          { header: "Month", key: "month", render: (_, row) => formatMonth(row.month) },
          { header: "Port", key: "port", render: (_, row) => row.port.name },
          { header: "On time", key: "onTime", render: (_, row) => row.onTime.toLocaleString("en-GB") },
          { header: "Late", key: "late", render: (_, row) => row.late.toLocaleString("en-GB") },
          {
            header: "Late share",
            render: (_, row) => toPercent(row.late, row.onTime + row.late),
          },
        ]}
      />
    </Section>
  );
};

export { LodgementReport };
