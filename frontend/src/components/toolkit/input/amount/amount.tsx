"use client";

import { ChangeEvent, FocusEvent, useState } from "react";
import { Controller, FieldValues, PathValue } from "react-hook-form";

import { Dropdown } from "@/ui";
import { Input } from "@/ui/input";
import { InputVariant } from "@/ui/input/base/enum";

import { defaultAmount, operators } from "./constant";
import { toAmountValue } from "./helper";
import { AmountProps, AmountValue } from "./type";

const AmountInput = <T extends FieldValues>({
  name,
  control,
  label = "Amount",
  placeholder = "0",
  disabled = false,
  className = "",
  variant = InputVariant.FIELDSET,
}: AmountProps<T>) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultAmount as PathValue<T, typeof name>}
      render={({ field }) => {
        const amount = toAmountValue(field.value);

        const operatorLabel =
          operators.find((option) => option.value === amount.operator)?.label ??
          ">";

        const handleOperator = (operator: AmountValue["operator"]) => {
          field.onChange({
            operator,
            price: amount.price,
          });
        };

        const handlePrice = (event: ChangeEvent<HTMLInputElement>) => {
          const price = event.target.value;

          field.onChange({
            operator: amount.operator,
            price: price === "" ? null : price,
          });
        };

        return (
          <AmountField
            name={String(name)}
            label={label}
            placeholder={placeholder}
            disabled={disabled}
            className={className}
            variant={variant}
            amount={amount}
            operatorLabel={operatorLabel}
            onOperator={handleOperator}
            onPrice={handlePrice}
          />
        );
      }}
    />
  );
};

type AmountFieldProps = {
  name: string;
  label?: string;
  placeholder: string;
  disabled: boolean;
  className: string;
  variant: InputVariant;
  amount: AmountValue;
  operatorLabel: string;
  onOperator: (operator: AmountValue["operator"]) => void;
  onPrice: (event: ChangeEvent<HTMLInputElement>) => void;
};

const AmountField = ({
  name,
  label,
  placeholder,
  disabled,
  className,
  variant,
  amount,
  operatorLabel,
  onOperator,
  onPrice,
}: AmountFieldProps) => {
  const [focused, setFocused] = useState(false);

  const hasValue =
    amount.price !== null &&
    amount.price !== undefined &&
    String(amount.price).length > 0;

  const isFloating =
    (variant === InputVariant.FIELDSET || variant === InputVariant.CLASSIC) &&
    (focused || hasValue);

  const hideEmptyPlaceholder =
    (variant === InputVariant.FIELDSET || variant === InputVariant.CLASSIC) &&
    !isFloating;

  const priceId = `${name}.price`;
  const legendLabel = label ? label : "\u200B";

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  const shellClassName = [
    "discount",
    variant === InputVariant.FIELDSET ? "toolkit-fieldset" : "",
    variant === InputVariant.CLASSIC ? "input-classic" : "",
    isFloating ? "is-floating" : "",
    disabled ? "is-disabled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const controls = (
    <>
      <div className="discount-type">
        <Dropdown
          placement="bottom-start"
          width="w-28"
          items={operators.map((option) => ({
            label: option.label,
            disabled,
            onClick: () => onOperator(option.value),
          }))}
        >
          <button
            type="button"
            className="discount-type-trigger"
            disabled={disabled}
          >
            {operatorLabel}
          </button>
        </Dropdown>
      </div>

      <Input
        type="number"
        name={priceId}
        value={amount.price == null ? "" : String(amount.price)}
        onChange={onPrice}
        placeholder={hideEmptyPlaceholder ? "" : placeholder}
        disabled={disabled}
        className="discount-amount"
        variant={InputVariant.NORMAL}
      />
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
              htmlFor={priceId}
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
              htmlFor={priceId}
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

      <div className="discount">{controls}</div>
    </div>
  );
};

export default AmountInput;
