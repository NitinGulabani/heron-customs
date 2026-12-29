"use client";

import { Amount, DateTime, useAccess } from "@/components/toolkit";
import { useApi } from "@/hooks";
import { InvoiceType } from "@/types/invoice";

import { toFilters } from "../helper";
import { DashboardPanel, DashboardRow } from "../panel";
import { RecentPaymentsProps } from "./type";

const RecentPayments = ({ filters }: RecentPaymentsProps) => {
  const { can } = useAccess();
  const canView = can("invoice.view");
  const { data, isLoading } = useApi({
    endpoint: "dashboard.recentPayments",
    query: toFilters(filters),
    enabled: canView,
  });
  const invoices = (data ?? []) as InvoiceType[];

  if (!canView) {
    return null;
  }

  return (
    <DashboardPanel
      title="Recent Payments"
      compact
      emptyMessage="No payments in range"
      loading={isLoading}
      isEmpty={!invoices.length}
    >
      {invoices.map((invoice) => (
        <DashboardRow
          key={invoice.id}
          icon="wallet"
          iconClassName="bg-success/15 text-success"
          title={invoice.customer?.name || "—"}
          code={invoice.invoiceNumber}
          subtitle={
            <DateTime value={invoice.updatedAt || invoice.invoiceDate} />
          }
          value={<Amount data={invoice} roundOff={invoice.isRoundOff} />}
        />
      ))}
    </DashboardPanel>
  );
};

export default RecentPayments;
