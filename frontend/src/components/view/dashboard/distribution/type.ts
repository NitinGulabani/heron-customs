import { DashboardChart } from "../type";

type DashboardDistributionsProps = {
  invoiceDistribution: DashboardChart;
  quotationDistribution: DashboardChart;
  purchaseOrderDistribution: DashboardChart;
};

type ChartCardProps = {
  title: string;
  chart: DashboardChart;
};

export type { DashboardDistributionsProps, ChartCardProps };
