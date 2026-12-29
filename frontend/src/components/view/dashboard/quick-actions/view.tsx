"use client";

import { Section } from "@/ui";
import { Icon } from "@/ui/icon";

import { useRedirect } from "@/hooks";
import { useAccess } from "@/components/toolkit";

import { sectionClassName } from "../constant";
import { DashboardQuickActionsProps, QuickAction } from "./type";

const QuickActions = ({
  onAddCustomer,
  onAddExpense,
}: DashboardQuickActionsProps) => {
  const { redirect } = useRedirect();
  const { can } = useAccess();

  const actions: QuickAction[] = [
    {
      label: "New Quotation",
      icon: "fileText",
      permission: "quotation.create",
      onClick: () => redirect("quotation.create"),
    },
    {
      label: "Add Customer",
      icon: "client",
      permission: "customer.create",
      onClick: onAddCustomer,
    },
    {
      label: "Add Expense",
      icon: "expense",
      permission: "expense.create",
      onClick: onAddExpense,
    },
    {
      label: "Inventory",
      icon: "inventory",
      permission: "inventory.create",
      onClick: () => redirect("inventory"),
    },
  ];

  const visible = actions.filter((action) => can(action.permission));

  if (!visible.length) {
    return null;
  }

  return (
    <Section title="Quick Actions" className={sectionClassName}>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {visible.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={action.onClick}
            className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border/80 bg-background/40 px-2 py-3.5 text-center transition hover:border-primary/40 hover:bg-primary/5"
          >
            <span className="flex size-9 items-center justify-center rounded-full border border-primary/35 text-primary">
              <Icon icon={action.icon} className="text-base" />
            </span>
            <span className="text-[11px] font-medium leading-tight text-foreground">
              {action.label}
            </span>
          </button>
        ))}
      </div>
    </Section>
  );
};

export default QuickActions;
