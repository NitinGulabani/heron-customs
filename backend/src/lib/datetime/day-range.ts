import { DateTime } from "luxon";

type DayRangeParams = {
  from?: string; // "2026-11-01"
  to?: string; // this day is included
  timezone: string;
};

type DayRange = {
  start?: Date;
  end?: Date; // the first moment after the range
};

// Whole days in a timezone, as moments in UTC
const toDayRange = ({ from, to, timezone }: DayRangeParams): DayRange => {
  const startOf = (day: string) => DateTime.fromISO(day, { zone: timezone }).startOf("day");

  return {
    start: from ? startOf(from).toJSDate() : undefined,
    end: to ? startOf(to).plus({ days: 1 }).startOf("day").toJSDate() : undefined,
  };
};

export { toDayRange };
export type { DayRange };
