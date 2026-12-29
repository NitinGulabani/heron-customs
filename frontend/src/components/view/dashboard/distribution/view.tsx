"use client";

import { Section } from "@/ui";
import { Chart } from "@/ui/dynamic";

import { DashboardDistributionsProps, ChartCardProps } from "./type";

const ChartCard = ({ title, chart }: ChartCardProps) => (
  <Section title={title}>
    <div className="h-48">
      <Chart
        type="donut"
        data={{
          labels: chart.labels,
          datasets: [
            {
              label: title,
              data: chart.data,
            },
          ],
        }}
      />
    </div>
  </Section>
);

const DashboardDistributions = ({
  invoiceDistribution,
  quotationDistribution,
  purchaseOrderDistribution,
}: DashboardDistributionsProps) => {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <ChartCard title="Invoice Distribution" chart={invoiceDistribution} />
      <ChartCard title="Quotation Distribution" chart={quotationDistribution} />
      <ChartCard
        title="Purchase Order Distribution"
        chart={purchaseOrderDistribution}
      />
    </div>
  );
};

export default DashboardDistributions;
