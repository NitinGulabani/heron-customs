
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Controller, type FieldValues } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import dayjs from "dayjs";

import { Icon } from "@/ui/icon";
import { InputError } from "../error";
import { useCalendar, useClickOutside } from "./hook";
import CalendarLoader from "./loader";
import type { CalendarBaseProps, CalendarProps } from "./type";
import { useTheme } from "../../theme";
import { InputVariant } from "../base/enum";

const DEFAULT_FORMAT_BY_MODE = {
  date: "DD/MM/YYYY",
  month: "MMMM YYYY",
  year: "YYYY",
  time: "HH:mm",
} as const;

const DEFAULT_PLACEHOLDER_BY_MODE = {
  date: "Select date",
  month: "Select month",
  year: "Select year",
  time: "Select time",
} as const;

const CalendarBase = ({
  mode = "date",
  value,
  defaultValue,
  onChange,
  onBlur,
  label,
  placeholder,
  helperText,
  required,
  disabled = false,
  readOnly = false,
  loading = false,
  showIcon = true,
  minDate,
  maxDate,
  variant = InputVariant.FIELDSET,
  className,
  classNames,
  dateFormat,
  error,
  id,
}: CalendarBaseProps) => {
  const { calendar: calendarTheme } = useTheme();
  const rootRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false);
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const labelId = `${fieldId}-label`;
  const helperId = `${fieldId}-helper`;
  const monthSelectId = `${fieldId}-month`;
  const yearSelectId = `${fieldId}-year`;

  const mergedClassNames = {
    root: classNames?.root ?? className,
  };

  const calendar = useCalendar({
    mode,
    value,
    defaultValue,
    onChange,
    onBlur,
    minDate,
    maxDate,
    disabled,
    readOnly,
  });

  useEffect(() => {
    setIsClient(true);
  }, []);

  const panelInsideRefs = useMemo(
    () => [calendar.panelRef],
    [calendar.panelRef],
  );

  useClickOutside({
    ref: rootRef,
    refs: panelInsideRefs,
    enabled: calendar.state.isOpen,
    onOutsideClick: calendar.actions.close,
  });

  const resolvedFormat = dateFormat ?? DEFAULT_FORMAT_BY_MODE[mode];
  const resolvedPlaceholder = placeholder ?? DEFAULT_PLACEHOLDER_BY_MODE[mode];
  const displayValue = calendar.state.selectedValue
    ? dayjs(calendar.state.selectedValue).format(resolvedFormat)
    : null;
  const hasValue = Boolean(displayValue);

  // CLASSIC / FIELDSET: open counts as focused; selected value keeps label floated
  const isFloating =
    (variant === InputVariant.CLASSIC || variant === InputVariant.FIELDSET) &&
    (calendar.state.isOpen || hasValue);

  const hideEmptyPlaceholder =
    (variant === InputVariant.CLASSIC || variant === InputVariant.FIELDSET) &&
    !isFloating;

  const popupPosition = calendar.popupPosition;
  const placement = popupPosition?.placement ?? "bottom";

  // Position comes from usePopupPosition (trigger getBoundingClientRect + viewport clamp).
  const dropdownStyle = popupPosition
    ? {
        position: "fixed" as const,
        top: popupPosition.top,
        left: popupPosition.left,
        width: popupPosition.width,
        zIndex: 1000,
      }
    : // Not measured yet: without this it would make the page longer for a moment
      { position: "fixed" as const, top: 0, left: 0 };
  const renderRequired = () =>
    required ? <span className="required"> *</span> : null;

  const triggerClassName = [
    "calendar-trigger",
    calendarTheme.className,
    classNames?.trigger ?? "",
    error ? "calendar-trigger-error" : "",
    variant === InputVariant.FIELDSET ? "calendar-fieldset-trigger" : "",
    variant === InputVariant.CLASSIC ? "calendar-classic-trigger" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const triggerDisplay =
    hideEmptyPlaceholder && !hasValue
      ? null
      : (displayValue ?? resolvedPlaceholder);

  const renderTrigger = () => (
    <button
      ref={calendar.triggerRef}
      id={fieldId}
      type="button"
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={calendar.state.isOpen}
      aria-controls={calendar.panelId}
      aria-labelledby={label ? labelId : undefined}
      aria-describedby={helperText ? helperId : undefined}
      aria-invalid={Boolean(error)}
      aria-readonly={readOnly || undefined}
      onClick={calendar.actions.toggle}
      onKeyDown={calendar.actions.onTriggerKeyDown}
      className={triggerClassName}
    >
      <span
        className={displayValue ? "calendar-value" : "calendar-placeholder"}
      >
        {triggerDisplay}
      </span>

      {showIcon && (
        <Icon
          icon={"calendar"}
          className={`calendar-icon ${classNames?.icon ?? ""}`}
          aria-hidden="true"
        />
      )}
    </button>
  );

  const renderField = () => {
    if (variant === InputVariant.FIELDSET) {
      const legendLabel = label ? `${label}${required ? " *" : ""}` : "\u200B";

      return (
        <div
          className={[
            "calendar-fieldset",
            disabled ? "is-disabled" : "",
            error ? "is-invalid" : "",
            isFloating ? "is-floating" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-invalid={error ? "true" : undefined}
        >
          {renderTrigger()}

          <fieldset className="calendar-fieldset-outline" aria-hidden="true">
            <legend>
              <span>{legendLabel}</span>
            </legend>
          </fieldset>

          {label && (
            <label
              id={labelId}
              htmlFor={fieldId}
              className={[
                "calendar-fieldset-label",
                isFloating ? "is-floating" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {label}
              {renderRequired()}
            </label>
          )}
        </div>
      );
    }

    if (variant === InputVariant.CLASSIC) {
      return (
        <div
          className={[
            "input-classic",
            "calendar-classic",
            error ? "is-invalid" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-invalid={error ? "true" : undefined}
        >
          {renderTrigger()}

          {label && (
            <label
              id={labelId}
              htmlFor={fieldId}
              className={[
                "input-classic-label",
                isFloating ? "is-floating" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {label}
              {renderRequired()}
            </label>
          )}
        </div>
      );
    }

    return (
      <>
        {label && (
          <label
            id={labelId}
            htmlFor={fieldId}
            className={`calendar-label ${classNames?.label ?? ""}`}
          >
            {label}
            {renderRequired()}
          </label>
        )}

        {renderTrigger()}
      </>
    );
  };

  const dropdown = (
    <AnimatePresence>
      {calendar.state.isOpen && (
        <motion.div
          key={calendar.panelId}
          ref={calendar.panelRef}
          id={calendar.panelId}
          role="dialog"
          aria-modal="true"
          aria-label={label ? `${label} picker` : "Date picker"}
          tabIndex={-1}
          style={dropdownStyle}
          initial={{
            opacity: 0,
            y: placement === "bottom" ? -8 : 8,
            scale: 0.98,
          }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{
            opacity: 0,
            y: placement === "bottom" ? -8 : 8,
            scale: 0.98,
          }}
          transition={{ duration: 0.18 }}
          onKeyDown={calendar.actions.onPanelKeyDown}
          className={`calendar-dropdown ${placement === "top" ? "calendar-dropdown-top" : ""} ${classNames?.menu ?? ""}`}
        >
            {loading ? (
              <CalendarLoader />
            ) : mode === "date" ? (
              <>
                <div className={`calendar-header ${classNames?.header ?? ""}`}>
                  <button
                    type="button"
                    className="calendar-nav-button"
                    aria-label="Previous month"
                    onClick={() => calendar.actions.moveMonth(-1)}
                  >
                    <Icon
                      icon={"arrowLeft"}
                      className="calendar-nav-icon"
                      aria-hidden="true"
                    />
                  </button>

                  <div className="calendar-header-selects">
                    <select
                      id={monthSelectId}
                      className="calendar-select"
                      aria-label="Month"
                      value={calendar.state.viewMonth}
                      onChange={(event) =>
                        calendar.actions.setViewMonth(
                          Number(event.target.value),
                        )
                      }
                    >
                      {calendar.state.monthOptions.map((month) => (
                        <option
                          key={month.value}
                          value={month.value}
                          disabled={month.disabled}
                        >
                          {month.label}
                        </option>
                      ))}
                    </select>

                    <select
                      id={yearSelectId}
                      className="calendar-select calendar-select-year"
                      aria-label="Year"
                      value={calendar.state.viewYear}
                      onChange={(event) =>
                        calendar.actions.setViewYear(Number(event.target.value))
                      }
                    >
                      {calendar.state.yearOptions.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    className="calendar-nav-button"
                    aria-label="Next month"
                    onClick={() => calendar.actions.moveMonth(1)}
                  >
                    <Icon
                      icon={"arrowRight"}
                      className="calendar-nav-icon"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="calendar-weekdays" aria-hidden="true">
                  {calendar.state.weekdayLabels.map((weekday) => (
                    <span key={weekday} className="calendar-weekday">
                      {weekday}
                    </span>
                  ))}
                </div>

                <div
                  className="calendar-grid"
                  role="grid"
                  aria-label={dayjs(calendar.state.viewDate).format(
                    "MMMM YYYY",
                  )}
                >
                  {calendar.state.weeks.map((week, weekIndex) => (
                    <div
                      key={`week-${weekIndex}`}
                      role="row"
                      className="calendar-row"
                    >
                      {week.map((date) => {
                        const dayKey = dayjs(date).format("YYYY-MM-DD");
                        const selected = calendar.actions.isSameDay(date);
                        const focused = calendar.actions.isFocusedDay(date);
                        const outsideMonth =
                          !calendar.actions.isCurrentMonth(date);
                        const today = calendar.actions.isToday(date);
                        const dayDisabled = calendar.actions.isDisabled(date);

                        return (
                          <button
                            key={dayKey}
                            type="button"
                            role="gridcell"
                            tabIndex={focused ? 0 : -1}
                            disabled={dayDisabled}
                            aria-selected={selected}
                            aria-current={today ? "date" : undefined}
                            aria-label={dayjs(date).format(
                              "dddd, MMMM D, YYYY",
                            )}
                            onClick={() => calendar.actions.selectDate(date)}
                            onFocus={() =>
                              calendar.actions.setFocusedDate(date)
                            }
                            className={`
                                                            calendar-day
                                                            ${classNames?.day ?? ""}
                                                            ${outsideMonth ? "calendar-day-outside" : ""}
                                                            ${selected ? "calendar-day-selected" : ""}
                                                            ${focused ? "calendar-day-focused" : ""}
                                                            ${today ? "calendar-day-today" : ""}
                                                            ${dayDisabled ? "calendar-day-disabled" : ""}
                                                        `}
                          >
                            {dayjs(date).format("D")}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </>
            ) : mode === "month" ? (
              <>
                <div className={`calendar-header ${classNames?.header ?? ""}`}>
                  <button
                    type="button"
                    className="calendar-nav-button"
                    aria-label="Previous year"
                    onClick={() => calendar.actions.moveYear(-1)}
                  >
                    <Icon
                      icon={"arrowLeft"}
                      className="calendar-nav-icon"
                      aria-hidden="true"
                    />
                  </button>

                  <div className="calendar-header-selects">
                    <select
                      id={yearSelectId}
                      className="calendar-select calendar-select-year"
                      aria-label="Year"
                      value={calendar.state.viewYear}
                      onChange={(event) =>
                        calendar.actions.setViewYear(Number(event.target.value))
                      }
                    >
                      {calendar.state.yearOptions.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    className="calendar-nav-button"
                    aria-label="Next year"
                    onClick={() => calendar.actions.moveYear(1)}
                  >
                    <Icon
                      icon={"arrowRight"}
                      className="calendar-nav-icon"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="calendar-panel-grid">
                  {calendar.state.monthOptions.map((month) => {
                    const selected = calendar.actions.isSelectedMonth(
                      month.value,
                    );

                    return (
                      <button
                        key={month.value}
                        type="button"
                        disabled={month.disabled}
                        aria-pressed={selected}
                        onClick={() =>
                          calendar.actions.selectMonth(month.value)
                        }
                        className={`calendar-cell ${selected ? "calendar-cell-selected" : ""} ${month.disabled ? "calendar-cell-disabled" : ""}`}
                      >
                        {dayjs().month(month.value).format("MMM")}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : mode === "year" ? (
              <>
                <div className={`calendar-header ${classNames?.header ?? ""}`}>
                  <span className="calendar-static-label">Select year</span>
                </div>

                <div className="calendar-panel-grid calendar-year-grid">
                  {calendar.state.yearOptions.map((year) => {
                    const selected = calendar.actions.isSelectedYear(year);
                    const yearDisabled = calendar.actions.isYearDisabled(year);

                    return (
                      <button
                        key={year}
                        type="button"
                        disabled={yearDisabled}
                        aria-pressed={selected}
                        onClick={() => calendar.actions.selectYear(year)}
                        className={`calendar-cell ${selected ? "calendar-cell-selected" : ""} ${yearDisabled ? "calendar-cell-disabled" : ""}`}
                      >
                        {year}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className={`calendar-header ${classNames?.header ?? ""}`}>
                  <span className="calendar-static-label">Select time</span>
                </div>

                <div className="calendar-time">
                  <label className="calendar-time-field">
                    <span className="calendar-time-label">Hour</span>
                    <select
                      className="calendar-select"
                      aria-label="Hour"
                      value={calendar.state.selectedHour}
                      onChange={(event) =>
                        calendar.actions.setTimeValue(
                          Number(event.target.value),
                          calendar.state.selectedMinute,
                        )
                      }
                    >
                      {calendar.state.hourOptions.map((hour) => (
                        <option key={hour} value={hour}>
                          {String(hour).padStart(2, "0")}
                        </option>
                      ))}
                    </select>
                  </label>

                  <span className="calendar-time-separator">:</span>

                  <label className="calendar-time-field">
                    <span className="calendar-time-label">Minute</span>
                    <select
                      className="calendar-select"
                      aria-label="Minute"
                      value={calendar.state.selectedMinute}
                      onChange={(event) =>
                        calendar.actions.setTimeValue(
                          calendar.state.selectedHour,
                          Number(event.target.value),
                        )
                      }
                    >
                      {calendar.state.minuteOptions.map((minute) => (
                        <option key={minute} value={minute}>
                          {String(minute).padStart(2, "0")}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <button
                  type="button"
                  className="calendar-time-done"
                  onClick={calendar.actions.close}
                >
                  Done
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
  );

  return (
    <div
      ref={rootRef}
      className={`calendar ${calendar.state.isOpen ? "calendar-open" : ""} ${mergedClassNames.root ?? ""}`}
    >
      {renderField()}

      {isClient ? createPortal(dropdown, document.body) : null}

      {!error && helperText && (
        <p
          id={helperId}
          className={`calendar-helper ${classNames?.helper ?? ""}`}
        >
          {helperText}
        </p>
      )}

      {error && <InputError error={error} />}
    </div>
  );
};

const Calendar = <TFieldValues extends FieldValues = FieldValues>(
  props: CalendarProps<TFieldValues>,
) => {
  if ("control" in props && "name" in props) {
    const { control, name, ...rest } = props;

    return (
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <CalendarBase
            {...rest}
            id={name}
            value={field.value ?? null}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error}
          />
        )}
      />
    );
  }

  return <CalendarBase {...props} />;
};

export default Calendar;
