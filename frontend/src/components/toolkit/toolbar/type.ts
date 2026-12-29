import { Option } from "@/ui/input";

import type { PermissionInput } from "../permission";

import { FilterType, TimeFilter } from "./enum";

type FilterValue =
  | string
  | number
  | Date
  | boolean
  | (string | number)[]
  | null
  | DateRangeValue
  | NumberRangeValue
  | TimeFilterValue;

type DateRangeValue = {
  from: Date | null;
  to: Date | null;
};

type NumberRangeValue = {
  from: number | null;
  to: number | null;
};

type TimeFilterValue = {
  type: TimeFilter;
  from: Date | null;
  to: Date | null;
};

type FilterField = {
  name: string;
  label: string;
  type: FilterType;
  options?: Option[];
  placeholder?: string;
  min?: number;
  max?: number;
  minDate?: Date;
  maxDate?: Date;
};

type ToolbarFilters = Record<string, FilterValue>;

type ToolbarProps = {
  title?: string;
  search?: string;
  onSearch?: (value: string) => void;
  onCreate?: () => void;
  // Frontend permission key for the create button, e.g. "invoice.create".
  permission?: PermissionInput;
  filters?: FilterField[];
  values?: ToolbarFilters;
  onFilterChange?: (name: string, value: FilterValue) => void;
  onClear?: () => void;
  addButtonLabel?: string;
};

type FilterParams = {
  name: string;
  value: FilterValue;
};

type RenderFilterParams = {
  inPanel: boolean;
  field: FilterField;
};

export type {
  DateRangeValue,
  NumberRangeValue,
  TimeFilterValue,
  FilterField,
  FilterValue,
  ToolbarFilters,
  ToolbarProps,
  FilterParams,
  RenderFilterParams,
};
