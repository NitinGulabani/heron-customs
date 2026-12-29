import { DashboardFilters } from "../type";

type DashboardFiltersProps = {
  value: DashboardFilters;
  defaults: DashboardFilters;
  isCustom: boolean;
  onApply: (filters: DashboardFilters) => void;
  onReset: () => void;
};

export type { DashboardFiltersProps };
