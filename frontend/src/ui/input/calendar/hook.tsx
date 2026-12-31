import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import dayjs from "dayjs";

import type { UseCalendarProps, UseClickOutsideProps } from "./type";

const WEEKDAY_LABELS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;
const HOUR_OPTIONS = Array.from({ length: 24 }, (_, hour) => hour);
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, minute) => minute);
const VIEWPORT_PADDING = 8;
const POPUP_GAP = 8;
const POPUP_MIN_WIDTH = 280;

type PopupPosition = {
  top: number;
  left: number;
  width: number;
  placement: "bottom" | "top";
};

type MonthOption = {
  label: string;
  value: number;
  disabled: boolean;
};

const normalizeDate = (date: Date) => dayjs(date).startOf("day").toDate();

const isSameDay = (left?: Date | null, right?: Date | null) => {
  if (!left || !right) {
    return false;
  }

  return dayjs(left).isSame(right, "day");
};

const isDateDisabled = (date: Date, minDate?: Date, maxDate?: Date) => {
  const current = dayjs(date).startOf("day");

  if (minDate && current.isBefore(dayjs(minDate).startOf("day"))) {
    return true;
  }

  if (maxDate && current.isAfter(dayjs(maxDate).startOf("day"))) {
    return true;
  }

  return false;
};

const getYearBounds = (minDate?: Date, maxDate?: Date) => {
  const currentYear = dayjs().year();
  const minYear = minDate ? dayjs(minDate).year() : currentYear - 120;
  const maxYear = maxDate ? dayjs(maxDate).year() : currentYear + 10;

  return {
    minYear: Math.min(minYear, maxYear),
    maxYear: Math.max(minYear, maxYear),
  };
};

const isMonthDisabledForYear = (
  month: number,
  year: number,
  minDate?: Date,
  maxDate?: Date,
) => {
  const monthStart = dayjs().year(year).month(month).startOf("month");
  const monthEnd = dayjs().year(year).month(month).endOf("month");

  if (minDate && monthEnd.isBefore(dayjs(minDate).startOf("day"))) {
    return true;
  }

  if (maxDate && monthStart.isAfter(dayjs(maxDate).startOf("day"))) {
    return true;
  }

  return false;
};

const isYearDisabled = (year: number, minDate?: Date, maxDate?: Date) => {
  const yearStart = dayjs().year(year).startOf("year");
  const yearEnd = dayjs().year(year).endOf("year");

  if (minDate && yearEnd.isBefore(dayjs(minDate).startOf("day"))) {
    return true;
  }

  if (maxDate && yearStart.isAfter(dayjs(maxDate).startOf("day"))) {
    return true;
  }

  return false;
};

const clampDay = (base: dayjs.Dayjs, year: number, month: number) =>
  Math.min(base.date(), dayjs().year(year).month(month).daysInMonth());

const buildMonthOptions = (
  year: number,
  minDate?: Date,
  maxDate?: Date,
): MonthOption[] =>
  Array.from({ length: 12 }, (_, month) => ({
    label: dayjs().month(month).format("MMMM"),
    value: month,
    disabled: isMonthDisabledForYear(month, year, minDate, maxDate),
  }));

const buildYearOptions = (minDate?: Date, maxDate?: Date) => {
  const { minYear, maxYear } = getYearBounds(minDate, maxDate);
  const years: number[] = [];

  for (let year = maxYear; year >= minYear; year -= 1) {
    years.push(year);
  }

  return years;
};

const buildCalendarDays = (viewDate: Date) => {
  const start = dayjs(viewDate).startOf("month").startOf("week");
  const end = dayjs(viewDate).endOf("month").endOf("week");
  const days: Date[] = [];
  let current = start;

  while (current.isBefore(end) || current.isSame(end, "day")) {
    days.push(current.toDate());
    current = current.add(1, "day");
  }

  return days;
};

const buildWeeks = (days: Date[]) => {
  const rows: Date[][] = [];

  for (let index = 0; index < days.length; index += 7) {
    rows.push(days.slice(index, index + 7));
  }

  return rows;
};

const isSelectTarget = (target: EventTarget | null) =>
  target instanceof HTMLSelectElement;

const usePopupPosition = ({
  triggerRef,
  panelRef,
  isOpen,
  viewDate,
}: {
  triggerRef: RefObject<HTMLButtonElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  isOpen: boolean;
  viewDate: Date;
}) => {
  const [position, setPosition] = useState<PopupPosition | null>(null);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;

    if (!trigger) {
      return;
    }

    const triggerRect = trigger.getBoundingClientRect();
    const panel = panelRef.current;
    const panelHeight = panel?.getBoundingClientRect().height ?? 340;
    const maxWidth = window.innerWidth - VIEWPORT_PADDING * 2;
    const width = Math.min(
      Math.max(triggerRect.width, POPUP_MIN_WIDTH),
      maxWidth,
    );

    const spaceBelow = window.innerHeight - triggerRect.bottom - POPUP_GAP;
    const spaceAbove = triggerRect.top - POPUP_GAP;
    const openBelow = spaceBelow >= panelHeight || spaceBelow >= spaceAbove;
    const placement = openBelow ? "bottom" : "top";

    let top = openBelow
      ? triggerRect.bottom + POPUP_GAP
      : triggerRect.top - panelHeight - POPUP_GAP;

    top = Math.max(
      VIEWPORT_PADDING,
      Math.min(top, window.innerHeight - panelHeight - VIEWPORT_PADDING),
    );

    let left = triggerRect.left;

    if (left + width > window.innerWidth - VIEWPORT_PADDING) {
      left = window.innerWidth - width - VIEWPORT_PADDING;
    }

    left = Math.max(VIEWPORT_PADDING, left);

    setPosition({ top, left, width, placement });
  }, [panelRef, triggerRef]);

  useLayoutEffect(() => {
    if (!isOpen) {
      setPosition(null);
      return;
    }

    updatePosition();

    const frame = requestAnimationFrame(updatePosition);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [isOpen, updatePosition, viewDate]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleReposition = () => {
      updatePosition();
    };

    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, updatePosition]);

  return position;
};

const useCalendar = ({
  mode = "date",
  value,
  defaultValue = null,
  onChange,
  onBlur,
  minDate,
  maxDate,
  disabled = false,
  readOnly = false,
}: UseCalendarProps) => {
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isControlled = value !== undefined;

  const [internalValue, setInternalValue] = useState<Date | null>(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState<Date>(() =>
    normalizeDate(value ?? defaultValue ?? new Date()),
  );
  const [focusedDate, setFocusedDate] = useState<Date>(() =>
    normalizeDate(value ?? defaultValue ?? new Date()),
  );

  const selectedValue = isControlled ? (value ?? null) : internalValue;
  const viewMonth = dayjs(viewDate).month();
  const viewYear = dayjs(viewDate).year();

  const popupPosition = usePopupPosition({
    triggerRef,
    panelRef,
    isOpen,
    viewDate,
  });

  useEffect(() => {
    if (!selectedValue) {
      return;
    }

    const normalized = normalizeDate(selectedValue);

    setViewDate(normalized);
    setFocusedDate(normalized);
  }, [selectedValue]);

  const days = useMemo(() => buildCalendarDays(viewDate), [viewDate]);
  const weeks = useMemo(() => buildWeeks(days), [days]);
  const monthOptions = useMemo(
    () => buildMonthOptions(viewYear, minDate, maxDate),
    [viewYear, minDate, maxDate],
  );
  const yearOptions = useMemo(
    () => buildYearOptions(minDate, maxDate),
    [minDate, maxDate],
  );
  const selectedHour = selectedValue ? dayjs(selectedValue).hour() : 0;
  const selectedMinute = selectedValue ? dayjs(selectedValue).minute() : 0;

  const close = useCallback(() => {
    setIsOpen(false);
    onBlur?.();
  }, [onBlur]);

  const open = useCallback(() => {
    if (disabled || readOnly) {
      return;
    }

    const anchor = selectedValue ?? new Date();

    setViewDate(normalizeDate(anchor));
    setFocusedDate(normalizeDate(anchor));
    setIsOpen(true);
  }, [disabled, readOnly, selectedValue]);

  const toggle = useCallback(() => {
    if (isOpen) {
      close();
      return;
    }

    open();
  }, [close, isOpen, open]);

  const setValue = useCallback(
    (nextValue: Date | null) => {
      if (!isControlled) {
        setInternalValue(nextValue);
      }

      onChange?.(nextValue);
    },
    [isControlled, onChange],
  );

  const applyViewDate = useCallback((next: Date) => {
    const normalized = normalizeDate(next);

    setViewDate(normalized);
    setFocusedDate(normalized);
  }, []);

  const selectDate = useCallback(
    (date: Date) => {
      if (isDateDisabled(date, minDate, maxDate)) {
        return;
      }

      const normalized = normalizeDate(date);
      setValue(normalized);
      setFocusedDate(normalized);
      close();
    },
    [close, maxDate, minDate, setValue],
  );

  const moveMonth = useCallback((offset: number) => {
    setViewDate((current) => {
      const year = dayjs(current).year();
      const month = dayjs(current).month();
      const day = dayjs(current).date();
      const next = dayjs().year(year).month(month).date(1).add(offset, "month");
      const clampedDay = Math.min(day, next.daysInMonth());
      const nextDate = next.date(clampedDay).toDate();

      setFocusedDate(nextDate);

      return nextDate;
    });
  }, []);

  const moveYear = useCallback((offset: number) => {
    setViewDate((current) => dayjs(current).add(offset, "year").toDate());
  }, []);

  const selectYear = useCallback(
    (year: number) => {
      if (isYearDisabled(year, minDate, maxDate)) {
        return;
      }

      const base = dayjs(selectedValue ?? new Date());
      const next = base
        .year(year)
        .date(clampDay(base, year, base.month()))
        .startOf("day")
        .toDate();

      setValue(next);
      setViewDate(next);
      setFocusedDate(next);
      close();
    },
    [close, maxDate, minDate, selectedValue, setValue],
  );

  const selectMonth = useCallback(
    (month: number) => {
      if (isMonthDisabledForYear(month, viewYear, minDate, maxDate)) {
        return;
      }

      const base = dayjs(selectedValue ?? new Date());
      const next = base
        .year(viewYear)
        .month(month)
        .date(clampDay(base, viewYear, month))
        .startOf("day")
        .toDate();

      setValue(next);
      setViewDate(next);
      setFocusedDate(next);
      close();
    },
    [close, maxDate, minDate, selectedValue, setValue, viewYear],
  );

  const setTimeValue = useCallback(
    (hour: number, minute: number) => {
      const base = dayjs(selectedValue ?? new Date());
      const next = base
        .hour(hour)
        .minute(minute)
        .second(0)
        .millisecond(0)
        .toDate();

      setValue(next);
      setFocusedDate(next);
    },
    [selectedValue, setValue],
  );

  const setViewMonth = useCallback(
    (month: number) => {
      const day = Math.min(
        dayjs(focusedDate).date(),
        dayjs().year(viewYear).month(month).daysInMonth(),
      );

      applyViewDate(
        dayjs(viewDate).year(viewYear).month(month).date(day).toDate(),
      );
    },
    [applyViewDate, focusedDate, viewDate, viewYear],
  );

  const setViewYear = useCallback(
    (year: number) => {
      const day = Math.min(
        dayjs(focusedDate).date(),
        dayjs().year(year).month(viewMonth).daysInMonth(),
      );

      applyViewDate(
        dayjs(viewDate).year(year).month(viewMonth).date(day).toDate(),
      );
    },
    [applyViewDate, focusedDate, viewDate, viewMonth],
  );

  const moveFocusedDay = useCallback(
    (offset: number) => {
      setFocusedDate((current) => {
        const next = dayjs(current).add(offset, "day").toDate();

        if (isDateDisabled(next, minDate, maxDate)) {
          return current;
        }

        setViewDate(next);

        return next;
      });
    },
    [maxDate, minDate],
  );

  const moveFocusedWeek = useCallback(
    (offset: number) => {
      moveFocusedDay(offset * 7);
    },
    [moveFocusedDay],
  );

  const focusMonthBoundary = useCallback(
    (boundary: "start" | "end") => {
      const next =
        boundary === "start"
          ? dayjs(viewDate).startOf("month").toDate()
          : dayjs(viewDate).endOf("month").toDate();

      setFocusedDate(next);
      setViewDate(next);
    },
    [viewDate],
  );

  const onPanelKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (isSelectTarget(event.target)) {
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }

        return;
      }

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          moveFocusedDay(-1);
          break;
        case "ArrowRight":
          event.preventDefault();
          moveFocusedDay(1);
          break;
        case "ArrowUp":
          event.preventDefault();
          moveFocusedWeek(-1);
          break;
        case "ArrowDown":
          event.preventDefault();
          moveFocusedWeek(1);
          break;
        case "Home":
          event.preventDefault();
          focusMonthBoundary("start");
          break;
        case "End":
          event.preventDefault();
          focusMonthBoundary("end");
          break;
        case "PageUp":
          event.preventDefault();
          moveMonth(-1);
          break;
        case "PageDown":
          event.preventDefault();
          moveMonth(1);
          break;
        case "Enter":
        case " ":
          event.preventDefault();
          selectDate(focusedDate);
          break;
        case "Escape":
          event.preventDefault();
          close();
          break;
        default:
          break;
      }
    },
    [
      close,
      focusMonthBoundary,
      focusedDate,
      moveFocusedDay,
      moveFocusedWeek,
      moveMonth,
      selectDate,
    ],
  );

  const onTriggerKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (disabled || readOnly) {
        return;
      }

      if (
        event.key === "ArrowDown" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();

        if (!isOpen) {
          open();
        }
      }

      if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        close();
      }
    },
    [close, disabled, isOpen, open, readOnly],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    // The panel is at the end of the page, and the page must not scroll to it
    panelRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  return {
    panelId,
    panelRef,
    triggerRef,
    popupPosition,
    state: {
      mode,
      isOpen,
      viewDate,
      viewMonth,
      viewYear,
      focusedDate,
      selectedValue,
      days,
      weeks,
      weekdayLabels: WEEKDAY_LABELS,
      monthOptions,
      yearOptions,
      hourOptions: HOUR_OPTIONS,
      minuteOptions: MINUTE_OPTIONS,
      selectedHour,
      selectedMinute,
    },
    actions: {
      open,
      close,
      toggle,
      selectDate,
      selectMonth,
      selectYear,
      setTimeValue,
      moveMonth,
      moveYear,
      setViewMonth,
      setViewYear,
      setFocusedDate,
      onPanelKeyDown,
      onTriggerKeyDown,
      isSameDay: (date: Date) => isSameDay(date, selectedValue),
      isFocusedDay: (date: Date) => isSameDay(date, focusedDate),
      isCurrentMonth: (date: Date) => dayjs(date).isSame(viewDate, "month"),
      isToday: (date: Date) => dayjs(date).isSame(dayjs(), "day"),
      isDisabled: (date: Date) =>
        disabled || isDateDisabled(date, minDate, maxDate),
      isSelectedMonth: (month: number) =>
        Boolean(selectedValue) &&
        dayjs(selectedValue).month() === month &&
        dayjs(selectedValue).year() === viewYear,
      isMonthDisabled: (month: number) =>
        isMonthDisabledForYear(month, viewYear, minDate, maxDate),
      isSelectedYear: (year: number) =>
        Boolean(selectedValue) && dayjs(selectedValue).year() === year,
      isYearDisabled: (year: number) => isYearDisabled(year, minDate, maxDate),
    },
  };
};

const useClickOutside = <T extends HTMLElement = HTMLElement>({
  ref,
  refs,
  enabled = true,
  onOutsideClick,
}: UseClickOutsideProps<T>) => {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handler = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      const elements = [
        ref?.current ?? null,
        ...(refs ?? []).map((entry) => entry?.current ?? null),
      ].filter((element): element is T => Boolean(element));

      if (elements.length === 0) {
        return;
      }

      if (elements.some((element) => element.contains(target))) {
        return;
      }

      onOutsideClick(event);
    };

    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [enabled, onOutsideClick, ref, refs]);
};

export {
  useCalendar,
  useClickOutside,
  normalizeDate,
  isSameDay,
  isDateDisabled,
  WEEKDAY_LABELS,
};
