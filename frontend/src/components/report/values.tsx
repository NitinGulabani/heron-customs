import { Section } from "@/ui";

import { useApi } from "@/hooks";
import { formatCountryCode, formatDecimal, formatMonth } from "@/lib/formatter";
import { ValueReportType } from "@/types/report";

import { ReportTable } from "./table";
import { ReportProps } from "./type";

const ValueReport = ({ query }: ReportProps) => {
  const { data, isLoading, isError } = useApi({ endpoint: "report.values", query });
  const rows: ValueReportType[] = data ?? [];

  return (
    <Section title="Value and weight by country of origin and month">
      <p className="text-sm text-muted-foreground">
        Of declarations that were lodged with customs, by the month of lodging.
      </p>
      <ReportTable
        rows={rows}
        rowId={(row) => `${row.month} ${row.originCountry} ${row.baseCurrency}`}
        query={query}
        isLoading={isLoading}
        isError={isError}
        columns={[
          { header: "Month", key: "month", render: (_, row) => formatMonth(row.month) },
          {
            header: "Country of origin",
            key: "originCountry",
            render: (_, row) => formatCountryCode(row.originCountry),
          },
          {
            header: "Declarations",
            key: "declarations",
            render: (_, row) => row.declarations.toLocaleString("en-GB"),
          },
          {
            header: "Value",
            key: "baseValue",
            render: (_, row) => `${row.baseCurrency ?? ""} ${formatDecimal(row.baseValue)}`,
          },
          {
            header: "Gross weight",
            key: "grossWeightKg",
            render: (_, row) => `${formatDecimal(row.grossWeightKg)} kg`,
          },
        ]}
      />
    </Section>
  );
};

export { ValueReport };
