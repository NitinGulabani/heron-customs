import { Option } from "@/ui/input";

type FilterFieldType = "select" | "date" | "number";

type FilterValue = string | number | Date | boolean | null;

type FilterField = {
  name: string;
  label: string;
  type: FilterFieldType;
  options?: Option[];
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
};

type ToolbarFilters = Record<string, FilterValue>;

type ToolbarProps = {
  title?: string;
  search?: string;
  onSearch?: (value: string) => void;
  onCreate?: () => void;
  filters?: FilterField[];
  values?: ToolbarFilters;
  onFilterChange?: (name: string, value: FilterValue) => void;
  onClearFilters?: () => void;
};

export type {
  FilterField,
  FilterFieldType,
  FilterValue,
  ToolbarFilters,
  ToolbarProps,
};
