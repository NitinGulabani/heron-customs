import { describeChange } from "@/components/approval-rule";
import { formatCountryCode, formatHsCode, formatInZone, sentenceCase, titleCase } from "@/lib/formatter";
import { AuditEntryType, AuditPageType } from "@/types/audit";

import { FIELD_LABELS } from "./labels";

type Context = { references: AuditPageType["references"]; baseCurrency: string; zone?: string };

const toMap = (items: { id: number; name: string }[]) =>
  new Map(items.map(({ id, name }) => [id, name]));

/** One side of a change, with ids and codes as people know them. */
const describeValue = (field: string, value: unknown, { references, baseCurrency, zone }: Context) => {
  if (typeof value === "string") {
    if (field === "hsCode") return formatHsCode(value);
    if (field === "originCountry" || field === "country") return formatCountryCode(value);
    if (field === "deadlineAt" || field === "revokedAt") return formatInZone(value, zone);
    if (["status", "access", "category"].includes(field)) return titleCase(value);
  }
  if (typeof value === "number") {
    if (field === "importerId") return toMap(references.importers).get(value) ?? `Importer ${value}`;
    if (field === "portId") return toMap(references.ports).get(value) ?? `Port ${value}`;
  }
  if (field === "approvers" && Array.isArray(value)) return value.join(", ");

  return describeChange(field, value, {
    baseCurrency,
    importers: toMap(references.importers),
    people: toMap(references.users),
  });
};

const AuditChanges = ({ entry, ...context }: { entry: AuditEntryType } & Context) => (
  <ul className="space-y-0.5 whitespace-normal break-words">
    {Object.entries(entry.changes ?? {}).map(([field, [before, after]]) => (
      <li key={field}>
        <span className="font-medium">{FIELD_LABELS[field] ?? sentenceCase(field)}:</span>{" "}
        {before !== null && entry.action !== "removed" && (
          <>{describeValue(field, before, context)} &rarr; </>
        )}
        {describeValue(field, entry.action === "removed" ? before : after, context)}
      </li>
    ))}
  </ul>
);

export { AuditChanges };
