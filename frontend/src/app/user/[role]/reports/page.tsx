import { useMemo, useState } from "react";
import dayjs from "dayjs";

import { PageLayout } from "@/ui";
import { Calendar } from "@/ui/input";
import { InputVariant } from "@/ui/input/base";

import { Error } from "@/components/error";
import {
  ClearanceReport,
  HoldReport,
  LodgementReport,
  ReportQuery,
  ValueReport,
} from "@/components/report";
import { useAccess } from "@/components/toolkit";

import { toDay } from "@/lib/formatter";
import { useUser } from "@/stores/user";
import { ReportRange } from "@/types/report";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Reports" }];

/** This month and the eleven before it. */
const lastYear = (): ReportRange => ({
  from: dayjs().subtract(11, "month").startOf("month").toDate(),
  to: null,
});

const ReportsPage = () => {
  const { user } = useUser();
  const { can } = useAccess();
  const [range, setRange] = useState(lastYear);

  const query = useMemo(
    (): ReportQuery => ({ from: toDay(range.from) ?? undefined, to: toDay(range.to) ?? undefined }),
    [range],
  );

  if (!can("report.view")) {
    return <Error status={403} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header
        title="Reports"
        breadcrumb={breadCrumb}
        description={`Days and months are in ${user?.organisation?.timezone ?? "your organisation's timezone"}`}
      />

      <PageLayout.Content className="flex-col gap-4">
        <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-4">
          <Calendar
            label="From"
            placeholder="Any date"
            variant={InputVariant.NORMAL}
            value={range.from}
            maxDate={range.to ?? undefined}
            onChange={(from) => setRange((current) => ({ ...current, from }))}
          />
          <Calendar
            label="To"
            placeholder="Any date"
            variant={InputVariant.NORMAL}
            value={range.to}
            minDate={range.from ?? undefined}
            onChange={(to) => setRange((current) => ({ ...current, to }))}
          />
        </div>

        <LodgementReport query={query} />
        <ValueReport query={query} />
        <ClearanceReport query={query} />
        <HoldReport query={query} />
      </PageLayout.Content>
    </PageLayout>
  );
};

export default ReportsPage;
