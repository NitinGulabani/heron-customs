import { IconKey } from "@/ui/icon";

import { DashboardFilters, DashboardSummaryItemKey } from "../type";

type SummaryItem = {
  key: DashboardSummaryItemKey;
  title: string;
  icon: IconKey;
  route?: string;
  isAmount?: boolean;
  accent: string;
};

type DashboardSummaryProps = {
  filters: DashboardFilters;
};

type SummaryCardProps = {
  item: Omit<SummaryItem, "key">;
  value: number | string | React.ReactNode;
};
export type { SummaryItem, DashboardSummaryProps, SummaryCardProps };
