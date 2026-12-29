
import { useEffect, useState } from "react";

import { Sidebar } from "@/ui";
import { Calendar, Input, Select } from "@/ui/input";

import {
  DateRangeValue,
  FilterParams,
  NumberRangeValue,
  RenderFilterParams,
  TimeFilterValue,
  ToolbarProps,
} from "./type";

import { FilterType, TimeFilter } from "./enum";

import { getTimeFilterValue, hasEqualValues } from "./helper";
import { options } from "./constant";
import { InputVariant } from "@/ui/input/base";
import { Button, IconButton } from "../permission";

const Toolbar = ({
  title,
  search = "",
  onSearch,
  onCreate,
  permission,
  filters = [],
  values = {},
  onFilterChange,
  onClear,
  addButtonLabel,
}: ToolbarProps) => {
  const MAX_INLINE_FILTER = 3;

  const [open, setOpen] = useState(false);
  const [draftValues, setDraftValues] = useState(values);

  const showFilterPanel = filters.length > MAX_INLINE_FILTER;

  useEffect(() => {
    if (open) {
      setDraftValues({ ...values });
    }
  }, [open, values]);

  const handleFilter = ({ name, value }: FilterParams, inPanel: boolean) => {
    if (inPanel) {
      setDraftValues((previous) => ({
        ...previous,
        [name]: value,
      }));
      return;
    }

    onFilterChange?.(name, value);
  };

  const handleApply = () => {
    filters.forEach((field) => {
      const currentValue = values[field.name] ?? null;
      const draftValue = draftValues[field.name] ?? null;

      if (!hasEqualValues(currentValue, draftValue)) {
        onFilterChange?.(field.name, draftValue);
      }
    });

    setOpen(false);
  };

  const handleClear = () => {
    // Clear all draft filters immediately.
    setDraftValues({});

    // Use the parent callback when provided.
    if (onClear) {
      onClear();
    } else {
      // Otherwise, clear every filter through the existing change handler.
      filters.forEach((field) => {
        onFilterChange?.(field.name, null);
      });
    }

    setOpen(false);
  };

  const renderFilter = ({ field, inPanel }: RenderFilterParams) => {
    const label = inPanel ? field.label : undefined;
    const placeholder = field.placeholder ?? field.label;
    const currentValues = inPanel ? draftValues : values;
    const current = currentValues[field.name];

    const widthClass = inPanel ? "w-full" : "min-w-40";

    const rangeClass = inPanel
      ? "flex w-full flex-col  gap-3"
      : "flex min-w-80 items-end gap-2";

    const numberRangeClass = inPanel
      ? "flex w-full flex-col gap-3"
      : "flex min-w-64 items-end gap-2";

    if (field.type === FilterType.SELECT) {
      return (
        <div key={field.name} className={widthClass}>
          <Select
            label={label}
            placeholder={placeholder}
            options={(field?.options ?? []).map((option) => ({
              label: option.label ?? String(option.value ?? ""),
              value: String(option.value ?? ""),
            }))}
            value={
              current === null || current === undefined ? null : String(current)
            }
            onChange={(value: string | string[] | null) =>
              handleFilter(
                {
                  name: field.name,
                  value: value ?? null,
                },
                inPanel,
              )
            }
            clearable
          />
        </div>
      );
    }

    if (field.type === FilterType.DATE) {
      const minDate =
        field.name === "dateTo" && currentValues.dateFrom instanceof Date
          ? currentValues.dateFrom
          : field.minDate;

      const maxDate =
        field.name === "dateFrom" && currentValues.dateTo instanceof Date
          ? currentValues.dateTo
          : field.maxDate;
      return (
        <div key={field.name} className={inPanel ? "w-full" : "min-w-44"}>
          <Calendar
            label={label}
            placeholder={placeholder}
            value={current instanceof Date ? current : null}
            minDate={minDate}
            maxDate={maxDate}
            onChange={(value) =>
              handleFilter(
                {
                  name: field.name,
                  value,
                },
                inPanel,
              )
            }
          />
        </div>
      );
    }

    if (field.type === FilterType.DURATION) {
      const range: DateRangeValue =
        current &&
        typeof current === "object" &&
        "from" in current &&
        "to" in current
          ? (current as DateRangeValue)
          : { from: null, to: null };

      return (
        <div key={field.name} className={rangeClass}>
          <Calendar
            label={label}
            placeholder="From"
            value={range.from}
            maxDate={new Date()}
            onChange={(value) =>
              handleFilter(
                {
                  name: field.name,
                  value: {
                    from: value,
                    to:
                      value && range.to && range.to.getTime() < value.getTime()
                        ? null
                        : range.to,
                  },
                },
                inPanel,
              )
            }
          />

          <Calendar
            placeholder="To"
            minDate={range.from ?? undefined}
            value={range.to}
            onChange={(value) =>
              handleFilter(
                {
                  name: field.name,
                  value: {
                    from: range.from,
                    to: value,
                  },
                },
                inPanel,
              )
            }
            maxDate={new Date()}
          />
        </div>
      );
    }

    if (field.type === FilterType.RANGE) {
      const range: NumberRangeValue =
        current &&
        typeof current === "object" &&
        "from" in current &&
        "to" in current
          ? (current as NumberRangeValue)
          : { from: null, to: null };

      return (
        <div key={field.name} className={numberRangeClass}>
          <Input
            label={label}
            placeholder="Min"
            type="number"
            value={range.from == null ? "" : String(range.from)}
            min={field.min}
            max={field.max}
            onChange={(event) =>
              handleFilter(
                {
                  name: field.name,
                  value: {
                    from:
                      event.target.value === ""
                        ? null
                        : Number(event.target.value),
                    to: range.to,
                  },
                },
                inPanel,
              )
            }
          />

          <Input
            placeholder="Max"
            type="number"
            value={range.to == null ? "" : String(range.to)}
            min={field.min}
            max={field.max}
            onChange={(event) =>
              handleFilter(
                {
                  name: field.name,
                  value: {
                    from: range.from,
                    to:
                      event.target.value === ""
                        ? null
                        : Number(event.target.value),
                  },
                },
                inPanel,
              )
            }
          />
        </div>
      );
    }

    if (field.type === FilterType.TIME) {
      const timeFilter: TimeFilterValue =
        current && typeof current === "object" && "type" in current
          ? (current as TimeFilterValue)
          : getTimeFilterValue(TimeFilter.TODAY);

      const customRange: DateRangeValue = {
        from: timeFilter.from,
        to: timeFilter.to,
      };

      return (
        <div key={field.name} className={inPanel ? "w-full" : "min-w-44"}>
          <Select
            label={label}
            placeholder={placeholder}
            options={options}
            value={timeFilter.type}
            onChange={(value) => {
              if (!value) {
                handleFilter({ name: field.name, value: null }, inPanel);
                return;
              }

              handleFilter(
                {
                  name: field.name,
                  value: getTimeFilterValue(value as TimeFilter),
                },
                inPanel,
              );
            }}
            clearable
          />

          {timeFilter.type === TimeFilter.CUSTOM && (
            <div className="mt-3 flex flex-col gap-3">
              <Calendar
                placeholder="From"
                value={customRange.from}
                onChange={(value) =>
                  handleFilter(
                    {
                      name: field.name,
                      value: {
                        type: TimeFilter.CUSTOM,
                        from: value,
                        to:
                          value &&
                          customRange.to &&
                          customRange.to.getTime() < value.getTime()
                            ? null
                            : customRange.to,
                      },
                    },
                    inPanel,
                  )
                }
              />

              <Calendar
                placeholder="To"
                minDate={customRange.from ?? undefined}
                value={customRange.to}
                onChange={(value) =>
                  handleFilter(
                    {
                      name: field.name,
                      value: {
                        type: TimeFilter.CUSTOM,
                        from: customRange.from,
                        to: value,
                      },
                    },
                    inPanel,
                  )
                }
              />
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {title && <h1 className="text-xl font-semibold">{title}</h1>}

      <div className="flex flex-wrap items-center justify-end gap-2">
        {!showFilterPanel &&
          filters.map((field) =>
            renderFilter({
              field,
              inPanel: false,
            }),
          )}

        <div className="w-56">
          <Input
            placeholder="Search"
            icon={{ name: "search" }}
            value={search}
            variant={InputVariant.NORMAL}
            onChange={(event) => onSearch?.(event.target.value)}
          />
        </div>

        {onCreate && (
          <Button
            label={addButtonLabel ?? "Add"}
            icon="add"
            radius="pill"
            permission={permission}
            onClick={onCreate}
          />
        )}

        {showFilterPanel && (
          <IconButton
            className="bg-primary text-black hover:bg-foreground/80"
            icon="filter"
            title="Filters"
            onClick={() => setOpen(true)}
          />
        )}
      </div>

      {showFilterPanel && (
        <Sidebar
          open={open}
          onClose={() => setOpen(false)}
          placement="right"
          offcanvas
          title="Filters"
        >
          <div className="flex h-full flex-col">
            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex flex-col gap-3">
                {filters.map((field) =>
                  renderFilter({
                    field,
                    inPanel: true,
                  }),
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border p-4">
              <Button onClick={handleClear} size="sm" variant="cancel">
                Clear
              </Button>

              <Button onClick={handleApply} size="sm">
                Apply
              </Button>
            </div>
          </div>
        </Sidebar>
      )}
    </div>
  );
};

export default Toolbar;
