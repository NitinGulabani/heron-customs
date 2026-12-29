import { ReactNode } from "react";

import { IconKey } from "@/ui/icon";

type DashboardPanelProps = {
  title: string;
  info?: string;
  actionLabel?: string;
  onAction?: () => void;
  emptyMessage: string;
  emptyIcon?: IconKey;
  loading?: boolean;
  isEmpty?: boolean;
  children: ReactNode;
  compact?: boolean;
};

type DashboardRowProps = {
  icon?: IconKey;
  iconClassName?: string;
  media?: ReactNode;
  title: string;
  code?: string;
  subtitle?: ReactNode;
  meta?: ReactNode;
  value?: ReactNode;
  onClick?: () => void;
};

export type { DashboardPanelProps, DashboardRowProps };
