"use client";

import { Button, Section } from "@/ui";
import { useApi, useRedirect } from "@/hooks";
import { useAccess } from "@/components/toolkit";
import { UserRole } from "@/enums";
import { useUser } from "@/stores/user";

import { sectionClassName } from "../constant";
import { toFilters } from "../helper";
import { DashboardSummary } from "../type";
import { StaffOverviewProps } from "./type";

const StaffOverview = ({ filters }: StaffOverviewProps) => {
  const { can } = useAccess();
  const user = useUser((state) => state.user);
  const canView =
    can("staff.view") &&
    (user?.role?.key === UserRole.ADMIN || user?.role?.key === UserRole.STAFF);
  const { data } = useApi({
    endpoint: "dashboard.summary",
    query: toFilters(filters),
    enabled: canView,
  });
  const staffOverview = (data as DashboardSummary | null)?.staffOverview;
  const { redirect } = useRedirect();

  if (!canView || !staffOverview) {
    return null;
  }

  return (
    <Section
      title="Staff Overview"
      className={sectionClassName}
      rightContent={
        <Button
          type="button"
          label="Manage Staff"
          variant="outline"
          size="sm"
          onClick={() => redirect("staff")}
        />
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border/70 bg-muted/10 px-4 py-3">
          <p className="text-xs text-muted-foreground">Staff</p>
          <p className="mt-1 text-xl font-semibold">{staffOverview.total}</p>
        </div>
        <div className="rounded-xl border border-border/70 bg-muted/10 px-4 py-3">
          <p className="text-xs text-muted-foreground">Active Staff</p>
          <p className="mt-1 text-xl font-semibold text-success">
            {staffOverview.active}
          </p>
        </div>
        <div className="rounded-xl border border-border/70 bg-muted/10 px-4 py-3">
          <p className="text-xs text-muted-foreground">Inactive Staff</p>
          <p className="mt-1 text-xl font-semibold text-muted-foreground">
            {staffOverview.inactive}
          </p>
        </div>
      </div>
    </Section>
  );
};

export default StaffOverview;
