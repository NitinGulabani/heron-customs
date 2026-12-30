import { Button } from "@/ui/button";
import { Calendar, Select } from "@/ui/input";
import { InputVariant } from "@/ui/input/base";

import { useApi } from "@/hooks";
import { DeclarationStatus } from "@/enums/declaration";
import { titleCase, toDay, toOptions } from "@/lib/formatter";
import { DeclarationFilters } from "@/types/declaration";

const STATES = Object.values(DeclarationStatus).map((value) => ({ value, label: titleCase(value) }));

const SORTS = [
  { value: "createdAt.desc", label: "Newest first" },
  { value: "createdAt.asc", label: "Oldest first" },
  { value: "deadlineAt.asc", label: "Deadline, earliest first" },
  { value: "deadlineAt.desc", label: "Deadline, latest first" },
  { value: "arrivalDate.asc", label: "Arrival, earliest first" },
  { value: "arrivalDate.desc", label: "Arrival, latest first" },
  { value: "status.asc", label: "State" },
  { value: "importer.asc", label: "Importer, A to Z" },
  { value: "port.asc", label: "Port, A to Z" },
];

const NO_FILTERS: DeclarationFilters = {
  status: null,
  brokerId: null,
  importerId: null,
  portId: null,
  arrivalFrom: null,
  arrivalTo: null,
  sort: "createdAt.desc",
};

/** The filters as the API expects them, without the empty ones. */
const toListQuery = ({
  sort,
  arrivalFrom,
  arrivalTo,
  ...filters
}: DeclarationFilters): Record<string, string | number | null> => {
  const [sortKey, sortOrder] = sort.split(".");
  const query = {
    ...filters,
    arrivalFrom: toDay(arrivalFrom),
    arrivalTo: toDay(arrivalTo),
    sortKey,
    sortOrder,
  };
  return Object.fromEntries(Object.entries(query).filter(([, value]) => value !== null));
};

/** The same filters for an export, which has its own order. */
const toExportFilters = (filters: DeclarationFilters) => {
  const { sortKey: _key, sortOrder: _order, ...query } = toListQuery(filters);
  return query;
};

type ListFiltersProps = {
  value: DeclarationFilters;
  onChange: (value: DeclarationFilters) => void;
};

const ListFilters = ({ value, onChange }: ListFiltersProps) => {
  const { data } = useApi({ endpoint: "declaration.filters" });
  const brokers = toOptions(data?.brokers);

  const set = <Key extends keyof DeclarationFilters>(key: Key, next: DeclarationFilters[Key]) => {
    onChange({ ...value, [key]: next });
  };
  const isFiltered = Object.entries(value).some(([key, item]) => key !== "sort" && item !== null);

  const shared = { variant: InputVariant.NORMAL, placeholder: "All", clearable: true };

  return (
    <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-4">
      <Select
        {...shared}
        label="State"
        options={STATES}
        value={value.status}
        onChange={(next) => set("status", next || null)}
      />
      {/* Brokers only see their own, so they get no names to choose from */}
      {brokers.length > 0 && (
        <Select
          {...shared}
          label="Broker"
          options={brokers}
          value={value.brokerId}
          onChange={(next) => set("brokerId", next || null)}
          searchable
        />
      )}
      <Select
        {...shared}
        label="Importer"
        options={toOptions(data?.importers)}
        value={value.importerId}
        onChange={(next) => set("importerId", next || null)}
        searchable
      />
      <Select
        {...shared}
        label="Port"
        options={toOptions(data?.ports)}
        value={value.portId}
        onChange={(next) => set("portId", next || null)}
        searchable
      />
      <Calendar
        label="Arrival from"
        placeholder="Any date"
        variant={InputVariant.NORMAL}
        value={value.arrivalFrom}
        maxDate={value.arrivalTo ?? undefined}
        onChange={(next) => set("arrivalFrom", next)}
      />
      <Calendar
        label="Arrival to"
        placeholder="Any date"
        variant={InputVariant.NORMAL}
        value={value.arrivalTo}
        minDate={value.arrivalFrom ?? undefined}
        onChange={(next) => set("arrivalTo", next)}
      />
      <Select
        label="Sort by"
        variant={InputVariant.NORMAL}
        options={SORTS}
        value={value.sort}
        onChange={(next) => set("sort", next)}
      />
      {isFiltered && (
        <Button
          label="Clear filters"
          icon="close"
          size="sm"
          variant="outline"
          onClick={() => onChange({ ...NO_FILTERS, sort: value.sort })}
        />
      )}
    </div>
  );
};

export { ListFilters, NO_FILTERS, toExportFilters, toListQuery };
