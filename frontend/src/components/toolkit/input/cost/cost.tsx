"use client";

import { ChangeEvent, FocusEvent, useState } from "react";

import { Control, Controller, FieldValues, PathValue } from "react-hook-form";

import { Dropdown } from "@/ui";

import { Input } from "@/ui/input";
import { InputVariant } from "@/ui/input/base/enum";

import { defaultCost, costOptions } from "./constant";

import { toCostValue } from "./helper";

import { CostInputProps, CostValue } from "./type";
import { CostType } from "@/enums/payment";

const CostInput = <T extends FieldValues>({
  name,
  control,
  label = "Cost",
  placeholder = "0",
  disabled = false,
  className = "",
  variant = InputVariant.FIELDSET,
  item,
}: CostInputProps<T>) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultCost as PathValue<T, typeof name>}
      render={({ field }: { field: any }) => {
        const cost = toCostValue(field.value);

        const costTypeLabel =
          costOptions.find((option) => option.value === cost.type)?.label ??
          "Selling";

        const handleType = (type: CostValue["type"]) => {
          const resolvedCost =
            type === CostType.WEIGHTED
              ? Number(item?.weightedPrice ?? 0)
              : Number(item?.price ?? 0);

          field.onChange({
            type,
            cost: resolvedCost,
          });
        };

        const handleCost = (event: ChangeEvent<HTMLInputElement>) => {
          const value = event.target.value;

          field.onChange({
            type: cost.type,
            cost: value === "" ? null : value,
          });
        };

        return (
          <CostField
            control={control}
            name={String(name)}
            label={label}
            placeholder={placeholder}
            disabled={disabled}
            className={className}
            variant={variant}
            cost={cost}
            costTypeLabel={costTypeLabel}
            onType={handleType}
            onCost={handleCost}
          />
        );
      }}
    />
  );
};

type CostFieldProps = {
  control: any;
  name: string;
  label?: string;
  placeholder: string;
  disabled: boolean;
  className: string;
  variant: InputVariant;
  cost: CostValue;
  costTypeLabel: string;
  onType: (type: CostValue["type"]) => void;
  onCost: (event: ChangeEvent<HTMLInputElement>) => void;
};

const CostField = ({
  name,
  label,
  placeholder,
  disabled,
  className,
  variant,
  cost,
  costTypeLabel,
  control,
  onType,
  onCost,
}: CostFieldProps) => {
  const [focused, setFocused] = useState(false);

  const hasValue =
    cost.cost !== null &&
    cost.cost !== undefined &&
    String(cost.cost).length > 0;

  const isFloating =
    (variant === InputVariant.FIELDSET || variant === InputVariant.CLASSIC) &&
    (focused || hasValue);

  const hideEmptyPlaceholder =
    (variant === InputVariant.FIELDSET || variant === InputVariant.CLASSIC) &&
    !isFloating;

  const amountId = `${name}.cost`;
  const legendLabel = label ? label : "\u200B";

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  const shellClassName = [
    "cost",
    variant === InputVariant.FIELDSET ? "toolkit-fieldset" : "",
    variant === InputVariant.CLASSIC ? "input-classic" : "",
    isFloating ? "is-floating" : "",
    disabled ? "is-disabled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const controls = (
    <>
      <div className="cost-amount">
        <Input
          type="number"
          name={amountId}
          value={cost.cost == null ? "" : String(cost.cost)}
          onChange={onCost}
          control={control}
          placeholder={hideEmptyPlaceholder ? "" : placeholder}
          disabled={disabled}
          className="cost-input"
          variant={InputVariant.NORMAL}
        />
      </div>

      <div className="cost-type">
        <Dropdown
          placement="bottom-end"
          width="w-36"
          items={costOptions.map((option) => ({
            label: option.label,
            disabled,
            onClick: () => onType(option.value),
          }))}
        >
          <button
            type="button"
            className="cost-type-trigger"
            disabled={disabled}
          >
            {costTypeLabel}
          </button>
        </Dropdown>
      </div>
    </>
  );

  if (variant === InputVariant.FIELDSET) {
    return (
      <div className={`relative w-full ${className}`.trim()}>
        <div
          className={shellClassName}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
        >
          {controls}

          <fieldset className="toolkit-fieldset-outline" aria-hidden="true">
            <legend>
              <span>{legendLabel}</span>
            </legend>
          </fieldset>

          {label && (
            <label
              htmlFor={amountId}
              className={[
                "toolkit-fieldset-label",
                isFloating ? "is-floating" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {label}
            </label>
          )}
        </div>
      </div>
    );
  }

  if (variant === InputVariant.CLASSIC) {
    return (
      <div className={`relative w-full ${className}`.trim()}>
        <div
          className={shellClassName}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
        >
          {controls}

          {label && (
            <label
              htmlFor={amountId}
              className={[
                "input-classic-label",
                isFloating ? "is-floating" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {label}
            </label>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${className}`.trim()}>
      {label && <label className="label">{label}</label>}

      <div className="cost">{controls}</div>
    </div>
  );
};

export default CostInput;
