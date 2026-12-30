import { DateTime } from "luxon";

type DeadlineParams = {
  arrivalDate: Date; // date only, UTC midnight
  timezone: string;
  cutOffTime: string; // "16:00"
  leadDays: number;
};

const isWorkingDay = (date: DateTime) => date.weekday <= 5;

// The port's cut-off time, in the port's timezone, on the working day that is
// `leadDays` working days before the arrival date
const calculateDeadline = ({
  arrivalDate,
  timezone,
  cutOffTime,
  leadDays,
}: DeadlineParams): Date => {
  let day = DateTime.fromJSDate(arrivalDate, { zone: "utc" });

  for (let remaining = leadDays; remaining > 0; ) {
    day = day.minus({ days: 1 });
    if (isWorkingDay(day)) remaining -= 1;
  }

  // Only possible when leadDays is 0 and the shipment arrives on a weekend
  while (!isWorkingDay(day)) {
    day = day.minus({ days: 1 });
  }

  const [hour, minute] = cutOffTime.split(":").map(Number);

  return DateTime.fromObject(
    { year: day.year, month: day.month, day: day.day, hour, minute },
    { zone: timezone },
  ).toJSDate();
};

export { calculateDeadline };
export type { DeadlineParams };
