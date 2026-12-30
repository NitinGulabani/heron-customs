import { z } from "zod";

// Kept as text: which moments a day has depends on the timezone
const day = z.iso
  .date("Enter a valid date")
  .refine((value) => value >= "2000-01-01" && value < "2100-01-01", "Check the year")
  .optional();

const dayRangeFields = { from: day, to: day };

const isDayRange = ({ from, to }: { from?: string; to?: string }) => !from || !to || from <= to;

const DAY_RANGE_ERROR = { path: ["to"], error: "This date is before the first one" };

export { dayRangeFields, isDayRange, DAY_RANGE_ERROR };
