import { Detail, Section } from "@/ui";

import { useApi } from "@/hooks";
import { formatDecimal, formatMonth } from "@/lib/formatter";
import { ClearanceReportType } from "@/types/report";

import { ReportTable } from "./table";
import { ReportProps } from "./type";

const ClearanceReport = ({ query }: ReportProps) => {
  const { data, isLoading, isError } = useApi({ endpoint: "report.clearance", query });
  const report: ClearanceReportType | null = data;

  return (
    <Section title="Time from received to cleared">
      {report && report.cleared > 0 && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Detail label="Average" value={`${formatDecimal(report.averageHours)} hours`} />
          <Detail label="Declarations cleared" value={report.cleared.toLocaleString("en-GB")} />
        </div>
      )}
      <ReportTable
        rows={report?.months ?? []}
        rowId={({ month }) => month}
        query={query}
        isLoading={isLoading}
        isError={isError}
        columns={[
          { header: "Month cleared", key: "month", render: (_, row) => formatMonth(row.month) },
          {
            header: "Declarations cleared",
            key: "cleared",
            render: (_, row) => row.cleared.toLocaleString("en-GB"),
          },
          {
            header: "Average hours",
            key: "averageHours",
            render: (_, row) => formatDecimal(row.averageHours),
          },
        ]}
      />
    </Section>
  );
};

export { ClearanceReport };
