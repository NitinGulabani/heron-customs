"use client";

import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/ui";
import { Calendar } from "@/ui/input";

import { DashboardFilters } from "../type";
import { DashboardFiltersProps } from "./type";

/**
 * Global dashboard date range. Lives in the page header (right end) and drives
 * every section: summary, overview, recent payments and the revenue chart.
 */
const Filters = ({
  value,
  defaults,
  isCustom,
  onApply,
  onReset,
}: DashboardFiltersProps) => {
  const { control, handleSubmit, reset } = useForm<DashboardFilters>({
    defaultValues: value,
  });

  const values = useWatch({ control });

  const clear = () => {
    reset(defaults);
    onReset();
  };

  return (
    <form
      onSubmit={handleSubmit(onApply)}
      className="flex flex-wrap items-end justify-end gap-2"
    >
      <div className="w-40">
        <Calendar
          control={control}
          name="fromDate"
          label="Start Date"
          maxDate={values?.toDate ?? new Date()}
        />
      </div>

      <div className="w-40">
        <Calendar
          control={control}
          name="toDate"
          label="End Date"
          minDate={values?.fromDate}
          maxDate={new Date()}
        />
      </div>

      <div className="flex items-center gap-2 pb-0.5">
        <Button type="submit" label="Apply" />
        <Button
          type="button"
          label="Reset"
          variant="outline"
          onClick={clear}
          disabled={!isCustom}
        />
      </div>
    </form>
  );
};

export default Filters;
