import { Detail, Section } from "@/ui";

import { useApi } from "@/hooks";
import { HoldReportType } from "@/types/report";

import { ReportTable } from "./table";
import { ReportProps } from "./type";

const HoldReport = ({ query }: ReportProps) => {
  const { data, isLoading, isError } = useApi({ endpoint: "report.holds", query });
  const report: HoldReportType | null = data;

  return (
    <Section title="Holds by tariff chapter">
      <p className="text-sm text-muted-foreground">
        A declaration with goods of several chapters counts once for each of them, so the chapters
        can add up to more than the total.
      </p>
      {report && report.total > 0 && (
        <Detail label="Declarations held" value={report.total.toLocaleString("en-GB")} />
      )}
      <ReportTable
        rows={report?.chapters ?? []}
        rowId={({ chapter }) => chapter}
        query={query}
        isLoading={isLoading}
        isError={isError}
        columns={[
          { header: "Tariff chapter", key: "chapter" },
          { header: "Holds", key: "holds", render: (_, row) => row.holds.toLocaleString("en-GB") },
        ]}
      />
    </Section>
  );
};

export { HoldReport };
