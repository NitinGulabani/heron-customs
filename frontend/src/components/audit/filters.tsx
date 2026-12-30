import { Button } from "@/ui/button";
import { Calendar, Input, Select } from "@/ui/input";
import { InputVariant } from "@/ui/input/base";

import { AuditEntity } from "@/enums/audit";
import { useApi } from "@/hooks";
import { toDay } from "@/lib/formatter";
import { AuditFilters } from "@/types/audit";

import { ENTITY_LABELS } from "./labels";

const ENTITIES = Object.values(AuditEntity).map((value) => ({ value, label: ENTITY_LABELS[value] }));

const NO_AUDIT_FILTERS: AuditFilters = {
  entityType: null,
  declarationId: "",
  who: null,
  from: null,
  to: null,
};

/** The filters as the API expects them, without the empty ones. */
const toAuditQuery = ({ entityType, declarationId, who, from, to }: AuditFilters) => {
  const [kind, id] = who?.split(".") ?? [];
  const query = {
    entityType,
    declarationId: Number(declarationId) || null,
    userId: kind === "user" ? id : null,
    apiKeyId: kind === "key" ? id : null,
    from: toDay(from),
    to: toDay(to),
  };
  return Object.fromEntries(Object.entries(query).filter(([, value]) => value !== null));
};

type Named = { id: number; name: string };

type AuditFilterBarProps = { value: AuditFilters; onChange: (value: AuditFilters) => void };

const AuditFilterBar = ({ value, onChange }: AuditFilterBarProps) => {
  const { data } = useApi({ endpoint: "audit.filters" });
  const people = [
    ...(data?.users ?? []).map(({ id, name }: Named) => ({ value: `user.${id}`, label: name })),
    ...(data?.apiKeys ?? []).map(({ id, name }: Named) => ({
      value: `key.${id}`,
      label: `API key ${name}`,
    })),
  ];

  const set = <Key extends keyof AuditFilters>(key: Key, next: AuditFilters[Key]) => {
    onChange({ ...value, [key]: next });
  };
  const isFiltered = Object.values(value).some(Boolean);
  const shared = { variant: InputVariant.NORMAL, placeholder: "All", clearable: true };

  return (
    <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-4">
      <Select
        {...shared}
        label="What"
        options={ENTITIES}
        value={value.entityType}
        onChange={(next) => set("entityType", next || null)}
      />
      <Select
        {...shared}
        label="Who"
        options={people}
        value={value.who}
        onChange={(next) => set("who", next || null)}
        searchable
      />
      <Input
        label="Declaration no."
        placeholder="All"
        variant={InputVariant.NORMAL}
        value={value.declarationId}
        onChange={(event) => set("declarationId", event.target.value.replace(/\D/g, "").slice(0, 10))}
      />
      <Calendar
        label="From"
        placeholder="Any date"
        variant={InputVariant.NORMAL}
        value={value.from}
        maxDate={value.to ?? undefined}
        onChange={(next) => set("from", next)}
      />
      <Calendar
        label="To"
        placeholder="Any date"
        variant={InputVariant.NORMAL}
        value={value.to}
        minDate={value.from ?? undefined}
        onChange={(next) => set("to", next)}
      />
      {isFiltered && (
        <Button
          label="Clear filters"
          icon="close"
          size="sm"
          variant="outline"
          onClick={() => onChange(NO_AUDIT_FILTERS)}
        />
      )}
    </div>
  );
};

export { AuditFilterBar, NO_AUDIT_FILTERS, toAuditQuery };
