"use client";

import { Amount, DateTime, useAccess } from "@/components/toolkit";
import { Icon } from "@/ui/icon";
import { useApi } from "@/hooks";

import { toAmountData } from "../helper";
import { DashboardPanel, DashboardRow } from "../panel";
import { DashboardRemainingPayments } from "../type";

const RemainingPayments = () => {
  const { can } = useAccess();
  const canView = can("invoice.view");
  const { data, isLoading } = useApi({
    endpoint: "dashboard.remainingPayments",
    enabled: canView,
  });
  const remaining = data as DashboardRemainingPayments | null;
  const items = remaining?.items ?? [];

  if (!canView) {
    return null;
  }

  return (
    <DashboardPanel
      title="Remaining Payments"
      info="Invoices with an unpaid balance, earliest due date first"
      compact
      emptyMessage="No remaining payments"
      loading={isLoading}
      isEmpty={!items.length}
    >
      {remaining ? (
        <div className="flex items-center justify-between rounded-xl bg-muted/10 px-3 py-2 text-xs text-muted-foreground">
          <span>
            Total remaining ({remaining.count} invoice
            {remaining.count === 1 ? "" : "s"})
          </span>
          <span className="font-semibold text-foreground">
            <Amount data={toAmountData(remaining.totalRemaining)} />
          </span>
        </div>
      ) : null}

      {items.map((item) => (
        <DashboardRow
          key={item.id}
          icon={item.isOverdue ? "warning" : "wallet"}
          iconClassName={
            item.isOverdue
              ? "bg-danger/15 text-danger"
              : "bg-warning/15 text-warning"
          }
          title={item.customer?.companyName || item.customer?.name || "—"}
          code={item.invoiceNumber}
          subtitle={
            item.dueDate ? (
              <>
                {item.isOverdue ? "Overdue" : "Due"}{" "}
                <DateTime value={item.dueDate} />
              </>
            ) : undefined
          }
          meta={
            item.customer?.phone ? (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Icon icon="phone" className="text-xs" />
                {item.customer.phone}
              </span>
            ) : undefined
          }
          value={<Amount data={toAmountData(item.remainingAmount)} />}
        />
      ))}
    </DashboardPanel>
  );
};

export default RemainingPayments;
