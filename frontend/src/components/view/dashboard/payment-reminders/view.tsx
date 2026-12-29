"use client";

import { Amount, useAccess } from "@/components/toolkit";
import { useApi } from "@/hooks";

import { toAmountData } from "../helper";
import { DashboardPanel, DashboardRow } from "../panel";
import { DashboardReminderItem } from "../type";

const PaymentReminders = () => {
  const { can } = useAccess();
  const canView = can("invoice.view");
  const { data, isLoading } = useApi({
    endpoint: "dashboard.paymentReminders",
    enabled: canView,
  });
  const reminders = (data ?? []) as DashboardReminderItem[];

  if (!canView) {
    return null;
  }

  return (
    <DashboardPanel
      title="Payment Reminders"
      info="Shows only today's payment reminders"
      compact
      emptyMessage="No reminders for today"
      loading={isLoading}
      isEmpty={!reminders.length}
    >
      {reminders.map((reminder) => (
        <DashboardRow
          key={reminder.id}
          icon="bell"
          iconClassName="bg-warning/15 text-warning"
          title={reminder.customerName || "—"}
          code={reminder.invoiceNumber}
          value={<Amount data={toAmountData(reminder.amount)} />}
        />
      ))}
    </DashboardPanel>
  );
};

export default PaymentReminders;
