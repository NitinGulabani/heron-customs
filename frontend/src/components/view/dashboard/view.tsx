"use client";

import { useState } from "react";

import { PageLayout } from "@/ui";

import { CustomerFormModal, ExpenseFormModal } from "@/components/form";
import { useModal } from "@/hooks";
import { FormAction } from "@/enums";

import { defaultFilters } from "./helper";
import { DashboardFilters, DashboardOverviewTab } from "./type";

import Filters from "./filters";
import Overview from "./overview";
import Summary from "./summary";
import RevenueChart from "./revenue-chart";
import RemainingPayments from "./remaining-payments";
import QuickActions from "./quick-actions";
import PaymentReminders from "./payment-reminders";
import QuotationFollowUps from "./quotation-follow-ups";
import RecentPayments from "./recent-payments";
import StockAlerts from "./stock-alerts";
// import StaffOverview from "./staff-overview";

const Dashboard = () => {
  // Global date range (header, right end). `custom` stays null until the user applies one.
  const [custom, setCustom] = useState<DashboardFilters | null>(null);
  const [defaults] = useState<DashboardFilters>(defaultFilters);
  const filters = custom ?? defaults;
  const [tab, setTab] = useState<DashboardOverviewTab>("invoices");

  const expenseModal = useModal<{ action: FormAction }>();
  const customerModal = useModal<{ action: FormAction }>();

  return (
    <>
      <PageLayout.Header
        title="Dashboard"
        description="Here’s your business overview and key updates"
      >
        <Filters
          value={filters}
          defaults={defaults}
          isCustom={custom !== null}
          onApply={setCustom}
          onReset={() => setCustom(null)}
        />
      </PageLayout.Header>

      <div className="flex w-full min-w-0 flex-col gap-5">
        <Summary filters={filters} />

        <div className="grid w-full min-w-0 grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2">
            <RevenueChart filters={custom} />
          </div>
          <RemainingPayments />
        </div>

        <Overview tab={tab} onTabChange={setTab} filters={filters} />

        <div className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <PaymentReminders />
          <QuotationFollowUps />
          <RecentPayments filters={filters} />
          <StockAlerts />
        </div>

        <QuickActions
          onAddCustomer={() => customerModal.open({ action: FormAction.CREATE })}
          onAddExpense={() => expenseModal.open({ action: FormAction.CREATE })}
        />

        {/* <StaffOverview filters={filters} /> */}
      </div>

      <ExpenseFormModal
        open={expenseModal.data !== null}
        action={expenseModal.data?.action ?? FormAction.CREATE}
        close={expenseModal.close}
      />
      <CustomerFormModal
        open={customerModal.data !== null}
        action={customerModal.data?.action ?? FormAction.CREATE}
        close={customerModal.close}
      />
    </>
  );
};

export default Dashboard;
