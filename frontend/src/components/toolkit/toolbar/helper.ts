import { TimeFilter } from "./enum";
import { TimeFilterValue } from "./type";

const getDate = (date: Date) => {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
};

const getToday = () => getDate(new Date());

const getYesterday = () => {
  const date = getToday();
  date.setDate(date.getDate() - 1);
  return date;
};

const getStartOfWeek = () => {
  const date = getToday();
  const day = date.getDay();

  const diff = day === 0 ? 6 : day - 1;

  date.setDate(date.getDate() - diff);

  return date;
};

const getStartOfMonth = () => {
  const date = getToday();

  date.setDate(1);

  return date;
};

const getStartOfSixMonths = () => {
  const date = getToday();

  date.setMonth(date.getMonth() - 6);

  return date;
};

const getStartOfYear = () => {
  const date = getToday();

  date.setMonth(0);
  date.setDate(1);

  return date;
};

const getTimeFilterValue = (type: TimeFilter): TimeFilterValue => {
  const today = getToday();

  const timeFilters: Record<TimeFilter, () => TimeFilterValue> = {
    [TimeFilter.TODAY]: () => ({
      type,
      from: today,
      to: today,
    }),

    [TimeFilter.YESTERDAY]: () => {
      const yesterday = getYesterday();

      return {
        type,
        from: yesterday,
        to: yesterday,
      };
    },

    [TimeFilter.THIS_WEEK]: () => ({
      type,
      from: getStartOfWeek(),
      to: today,
    }),

    [TimeFilter.THIS_MONTH]: () => ({
      type,
      from: getStartOfMonth(),
      to: today,
    }),

    [TimeFilter.SIX_MONTHS]: () => ({
      type,
      from: getStartOfSixMonths(),
      to: today,
    }),

    [TimeFilter.THIS_YEAR]: () => ({
      type,
      from: getStartOfYear(),
      to: today,
    }),

    [TimeFilter.CUSTOM]: () => ({
      type,
      from: null,
      to: null,
    }),
  };

  return timeFilters[type]();
};

function hasEqualValues(first: unknown, second: unknown): boolean {
  if (Object.is(first, second)) return true;

  if (first instanceof Date && second instanceof Date) {
    return first.getTime() === second.getTime();
  }

  if (
    first &&
    second &&
    typeof first === "object" &&
    typeof second === "object"
  ) {
    const firstObject = first as Record<string, unknown>;
    const secondObject = second as Record<string, unknown>;
    const firstKeys = Object.keys(firstObject);
    const secondKeys = Object.keys(secondObject);

    return (
      firstKeys.length === secondKeys.length &&
      firstKeys.every((key) =>
        hasEqualValues(firstObject[key], secondObject[key]),
      )
    );
  }

  return false;
}

export {
  getDate,
  getToday,
  getYesterday,
  getStartOfWeek,
  getStartOfMonth,
  getStartOfSixMonths,
  getStartOfYear,
  getTimeFilterValue,
  hasEqualValues,
};
