import { DeclarationStatusBadge } from "@/components/declaration";
import { formatCountryCode, formatDecimal } from "@/lib/formatter";
import { RulePreviewType } from "@/types/approval-rule";

const describeTotal = (total: number, shown: number) => {
  if (total === 0) return "These conditions match no existing declarations.";
  const count = total === 1 ? "1 existing declaration" : `${total.toLocaleString("en-GB")} existing declarations`;
  return `These conditions match ${count}${total > shown ? `. The newest ${shown}:` : ":"}`;
};

/** What the conditions of a draft match now. Nothing has been saved. */
const RulePreview = ({ preview }: { preview: RulePreviewType }) => {
  const { total, baseCurrency, declarations } = preview;

  return (
    <section aria-live="polite" className="space-y-2 rounded border border-border p-3 text-sm">
      <p className="font-medium">{describeTotal(total, declarations.length)}</p>
      <p className="text-muted-foreground">
        A rule that is checked earlier can still decide first. Declarations without a value that
        the conditions need, such as an exchange rate, are not counted.
      </p>
      {declarations.length > 0 && (
        <div className="max-h-72 overflow-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr>
                <th className="py-1">No.</th>
                <th>State</th>
                <th>Importer</th>
                <th>Origin</th>
                <th>Value ({baseCurrency})</th>
                <th>Weight (kg)</th>
                <th>Chapters</th>
              </tr>
            </thead>
            <tbody>
              {declarations.map((item) => (
                <tr key={item.id} className="border-t border-border">
                  <td className="py-1">{item.id}</td>
                  <td><DeclarationStatusBadge value={item.status} /></td>
                  <td>{item.importer.name}</td>
                  <td>{item.originCountry ? formatCountryCode(item.originCountry) : "-"}</td>
                  <td>{formatDecimal(item.baseValue)}</td>
                  <td>{formatDecimal(item.grossWeightKg)}</td>
                  <td>{item.chapters.join(", ") || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export { RulePreview };
