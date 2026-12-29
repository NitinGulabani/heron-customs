import { IconKey } from "@/ui/icon";

type QuickAction = {
  label: string;
  icon: IconKey;
  permission?: string;
  onClick: () => void;
};

type DashboardQuickActionsProps = {
  onAddCustomer: () => void;
  onAddExpense: () => void;
};

export type { QuickAction, DashboardQuickActionsProps };
