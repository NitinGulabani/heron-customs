import dayjs from "dayjs";

type DateFormat = string;

const calculateAge = (birthDate: string | Date | null | undefined): number | null => {
    if (!birthDate) {
        return null;
    }

    const parsed = birthDate instanceof Date ? dayjs(birthDate) : dayjs(birthDate);

    if (!parsed.isValid()) {
        return null;
    }

    const age = dayjs().diff(parsed, "year");

    return age >= 0 ? age : null;
};

const toElapsedTime = (date: string | Date) => {
  const now = dayjs();
  const then = dayjs(date);
  const diffInSeconds = now.diff(then, "second");

  if (diffInSeconds < 60) return `${diffInSeconds}s`; // seconds
  const diffInMinutes = now.diff(then, "minute");
  if (diffInMinutes < 60) return `${diffInMinutes}m`; // minutes
  const diffInHours = now.diff(then, "hour");
  if (diffInHours < 24) return `${diffInHours}h`; // hours
  const diffInDays = now.diff(then, "day");
  if (diffInDays < 30) return `${diffInDays}d`; // days
  const diffInMonths = now.diff(then, "month");
  if (diffInMonths < 12) return `${diffInMonths}M`; // months
  const diffInYears = now.diff(then, "year");
  return `${diffInYears}y`; // years
};

export const formatDate = (
  date: string | Date,
  format: DateFormat = "DD MMM YYYY",
): string => {
  if (!date) return "-";

  const parsed =
    typeof date === "string" ? dayjs(date) : dayjs(date.toISOString());

  if (!parsed.isValid()) return "-";

  return parsed.format(format);
};

export { toElapsedTime, calculateAge };
