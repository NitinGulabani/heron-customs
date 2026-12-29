import { IconKey } from "../../icon";
import { JSX } from "react";
import { ToggleOptions } from "./enums";
import { DataGridType } from "../../datagrid";

type PageLayoutProps = {
  children: React.ReactNode;
};

type HeaderAction = {
  title?: string;
  icon: IconKey;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
};

type PageBreadcrumb = {
  label: string;
  href?: string;
  params?: Record<string, any>;
};

type HeaderLayoutProps = {
  children?: React.ReactNode;
  actions?: HeaderAction[];
  title?: string;
  toggle?: ToggleOptions;
  showToggle?: boolean;
  layout?: DataGridType;
  template?: () => JSX.Element;
  onToggle?: (layout: DataGridType) => void;
  setLayout?: (layout: DataGridType) => void;
  back?: boolean;
  onBack?: () => void;
  breadcrumb?: PageBreadcrumb[];
  description?: string;
};

type OverviewItemType = {
  id?: string | number;
  title: string;
  count: number | string | React.ReactNode;
};

type OverviewProps = {
  items: OverviewItemType[];
  classes?: string;
};

export type { PageLayoutProps, HeaderLayoutProps, HeaderAction, PageBreadcrumb, OverviewProps, OverviewItemType };
