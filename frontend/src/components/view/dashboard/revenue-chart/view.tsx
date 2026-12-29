"use client";

import { Section } from "@/ui";
import { Chart } from "@/ui/dynamic";
import { Amount } from "@/components/toolkit";
import { useApi } from "@/hooks";

import { sectionClassName } from "../constant";
import { toFilters } from "../helper";
import { DashboardRevenueChart } from "../type";
import { RevenueChartProps } from "./type";

const RevenueChart = ({ filters }: RevenueChartProps) => {
  // No custom range -> no query, the backend applies its 6-month default.
  const { data } = useApi({
    endpoint: "dashboard.revenueChart",
    query: filters ? toFilters(filters) : {},
  });

  const chart = data as DashboardRevenueChart | null;

  return (
    <Section
      title="Revenue"
      className={`min-w-0 ${sectionClassName}`}
      rightContent={
        chart ? (
          <span className="text-sm font-semibold">
            <Amount data={{ totalAmount: chart.totalRevenue }} />
          </span>
        ) : null
      }
    >
      <div className="h-64 rounded-xl border border-border/70 bg-muted/5 p-3">
        <Chart
          type="line"
          data={{
            labels: chart?.labels ?? [],
            datasets: [{ label: "Revenue", data: chart?.data ?? [] }],
          }}
        />
      </div>
    </Section>
  );
};

export default RevenueChart;
