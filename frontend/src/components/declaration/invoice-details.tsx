import { Detail, Section } from "@/ui";

import { formatCountryCode, formatDay, formatHsCode, titleCase } from "@/lib/formatter";
import { DeclarationDetailType } from "@/types/declaration";

import { ReadingStatusBadge } from "./status";

/** The invoice values for people who cannot change them. */
const InvoiceDetails = ({ declaration }: { declaration: DeclarationDetailType }) => {
  const { lines } = declaration;

  return (
    <>
      <Section title="Invoice values">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Detail
            label="Invoice reading"
            value={<ReadingStatusBadge value={declaration.readingStatus} />}
          />
          <Detail label="Exporter" value={declaration.exporterName} />
          <Detail label="Invoice number" value={declaration.invoiceNumber} />
          <Detail label="Invoice date" value={formatDay(declaration.invoiceDate)} />
          <Detail
            label="Total value"
            value={
              declaration.totalValue &&
              `${declaration.currency ?? ""} ${declaration.totalValue}`
            }
          />
          <Detail
            label="Gross weight"
            value={declaration.grossWeightKg && `${declaration.grossWeightKg} kg`}
          />
          <Detail
            label="Country of origin"
            value={formatCountryCode(declaration.originCountry)}
          />
          <Detail
            label="Category"
            value={declaration.category && titleCase(declaration.category)}
          />
        </div>
        {declaration.readingError && (
          <p className="text-sm text-danger">{declaration.readingError}</p>
        )}
      </Section>

      <Section title="Goods lines">
        {lines.length === 0 ? (
          <p className="text-sm text-muted-foreground">No goods lines yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="py-1">Description</th>
                <th>HS code</th>
                <th>Quantity</th>
                <th>Net weight (kg)</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={line.id} className="border-t border-border">
                  <td className="py-1">{line.description}</td>
                  <td>{formatHsCode(line.hsCode)}</td>
                  <td>{line.quantity ?? "-"}</td>
                  <td>{line.netWeightKg ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Section>    </>
  );
};

export { InvoiceDetails };
