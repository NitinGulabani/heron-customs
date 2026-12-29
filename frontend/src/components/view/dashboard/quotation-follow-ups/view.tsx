"use client";

import { Amount, useAccess } from "@/components/toolkit";
import { useApi, useRedirect } from "@/hooks";

import { toAmountData } from "../helper";
import { DashboardPanel, DashboardRow } from "../panel";
import { DashboardFollowUpItem } from "../type";

const QuotationFollowUps = () => {
  const { can } = useAccess();
  const { redirect } = useRedirect();
  const canView = can("quotation.view");
  const { data, isLoading } = useApi({
    endpoint: "dashboard.quotationFollowUps",
    enabled: canView,
  });
  const followUps: DashboardFollowUpItem[] = data ?? [];

  if (!canView) {
    return null;
  }

  return (
    <DashboardPanel
      title="Follow Ups"
      info="Shows only today's quotation follow-ups"
      compact
      emptyMessage="No follow-ups for today"
      loading={isLoading}
      isEmpty={!followUps.length}
    >
      {followUps.map((followUp) => (
        <DashboardRow
          key={followUp.id}
          icon="convert"
          iconClassName="bg-primary/15 text-primary"
          title={followUp.customerName || "—"}
          code={followUp.quotationNumber}
          value={<Amount data={toAmountData(followUp.amount)} />}
          onClick={() =>
            redirect("quotation.view", { id: String(followUp.quotationId) })
          }
        />
      ))}
    </DashboardPanel>
  );
};

export default QuotationFollowUps;
