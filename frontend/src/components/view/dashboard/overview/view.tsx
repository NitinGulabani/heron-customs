"use client";

import { Section } from "@/ui";
import { Chart } from "@/ui/dynamic";
import { Select } from "@/ui/input";
import { InputVariant } from "@/ui/input/base/enum";
import { useApi } from "@/hooks";

import { overviewOptions, sectionClassName, trendLabels } from "../constant";
import {
  activeChart,
  countByDateChart,
  emptyChart,
  toFilters,
  whatsappStatusChart,
} from "../helper";
import {
  DashboardChart,
  DashboardOverviewTab,
  DashboardSummary,
} from "../type";
import { DashboardOverviewProps } from "./type";

const Overview = ({ tab, onTabChange, filters }: DashboardOverviewProps) => {
  const { data } = useApi({
    endpoint: "dashboard.summary",
    query: toFilters(filters),
  });

  const summary = data as DashboardSummary | null;
  const invoiceChart = summary?.invoiceChart ?? emptyChart();
  const quotationChart = summary?.quotationChart ?? emptyChart();
  const purchaseOrderChart = countByDateChart(
    summary?.purchaseOrderActivity.map(({ date }) => ({ date })) ?? [],
    filters,
  );
  const customerChart = countByDateChart(
    summary?.customerActivity.map(({ date }) => ({ date })) ?? [],
    filters,
  );
  const productChart = countByDateChart(
    summary?.productActivity.map(({ date }) => ({ date })) ?? [],
    filters,
  );

  const invoiceDistribution = summary?.invoiceDistribution ?? emptyChart();
  const quotationDistribution = activeChart(
    summary?.quotationActivity.map((isActive) => ({ isActive })) ?? [],
  );
  const purchaseOrderDistribution = whatsappStatusChart(
    summary?.purchaseOrderActivity.map(({ status }) => ({
      whatsappLastStatus: status,
    })) ?? [],
  );
  const customerDistribution = activeChart(summary?.customerActivity ?? []);
  const productDistribution = activeChart(summary?.productActivity ?? []);

  const charts: Record<DashboardOverviewTab, DashboardChart> = {
    invoices: invoiceChart,
    quotations: quotationChart,
    purchaseOrders: purchaseOrderChart,
    customers: customerChart,
    products: productChart,
  };

  const distributions: Record<DashboardOverviewTab, DashboardChart> = {
    invoices: invoiceDistribution,
    quotations: quotationDistribution,
    purchaseOrders: purchaseOrderDistribution,
    customers: customerDistribution,
    products: productDistribution,
  };

  return (
    <Section
      title="Overview"
      className={sectionClassName}
      rightContent={
        <div className="w-48">
          <Select
            value={tab}
            options={overviewOptions}
            onChange={(value) =>
              onTabChange((value as DashboardOverviewTab) || "invoices")
            }
            variant={InputVariant.NORMAL}
            autoSelect={false}
            clearable={false}
          />
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-64 rounded-xl border border-border/70 bg-muted/5 p-3">
          <Chart
            type="line"
            data={{
              labels: charts[tab].labels,
              datasets: [
                {
                  label: trendLabels[tab],
                  data: charts[tab].data,
                },
              ],
            }}
          />
        </div>

        <div className="h-64 rounded-xl border border-border/70 bg-muted/5 p-3">
          <Chart
            type="donut"
            data={{
              labels: distributions[tab].labels,
              datasets: [
                {
                  label: "Distribution",
                  data: distributions[tab].data,
                },
              ],
            }}
          />
        </div>
      </div>
    </Section>
  );
};

export default Overview;
