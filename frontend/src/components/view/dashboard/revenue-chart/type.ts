import { DashboardFilters } from "../type";

type RevenueChartProps = {
  /** `null` = no custom range, backend default (last 6 months). */
  filters: DashboardFilters | null;
};

export type { RevenueChartProps };
