import { DashboardFilters, DashboardOverviewTab } from "../type";

type DashboardOverviewProps = {
  tab: DashboardOverviewTab;
  onTabChange: (tab: DashboardOverviewTab) => void;
  filters: DashboardFilters;
};

export type { DashboardOverviewProps };
