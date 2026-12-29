"use client";

import { ChangeEvent, FocusEvent, useState } from "react";
import {
  Controller,
  FieldError,
  FieldValues,
  get,
  PathValue,
} from "react-hook-form";

import { Dropdown } from "@/ui";
import { Input } from "@/ui/input";
import { InputVariant } from "@/ui/input/base/enum";
import { InputError } from "@/ui/input/error";

import { defaultDiscount, typeOptions } from "./constant";
import { getFieldError, toDiscountValue } from "./helper";
import { DiscountProps, DiscountValue } from "./type";
import { useBranch } from "@/hooks";
import { DiscountType } from "@/enums/payment";

/*
|--------------------------------------------------------------------------
| Types
|--------------------------------------------------------------------------
*/

type DiscountFieldProps<T extends FieldValues> = Omit<
  DiscountProps<T>,
  "control"
> & {
  value: unknown;
  onChange: (value: DiscountValue) => void;
  fieldError?: unknown;
  errors?: unknown;
};

/*
|--------------------------------------------------------------------------
| Discount Field
|--------------------------------------------------------------------------
*/

const DiscountField = <T extends FieldValues>({
  name,
  label,
  placeholder = "0",
  required = false,
  disabled = false,
  className = "",
  variant = InputVariant.FIELDSET,
  value,
  onChange,
  fieldError,
  errors,
}: DiscountFieldProps<T>) => {
  const { currencySymbol } = useBranch();
  const [focused, setFocused] = useState(false);

  const discount = toDiscountValue(value);
  const amountId = `${String(name)}.amount`;

  const typeLabel =
    discount.type === DiscountType.FIXED
      ? currencySymbol
      : (typeOptions.find((option) => option.value === discount.type)?.label ??
        "%");

  const error: FieldError | undefined =
    getFieldError(fieldError) ??
    getFieldError(get(errors, `${String(name)}.amount`)) ??
    getFieldError(get(errors, `${String(name)}.type`)) ??
    getFieldError(get(errors, String(name)));

  const hasValue =
    discount.amount !== null &&
    discount.amount !== undefined &&
    String(discount.amount).length > 0;

  const isFloating =
    (variant === InputVariant.FIELDSET || variant === InputVariant.CLASSIC) &&
    (focused || hasValue);

  const hideEmptyPlaceholder =
    (variant === InputVariant.FIELDSET || variant === InputVariant.CLASSIC) &&
    !isFloating;

  const handleTypeChange = (type: DiscountValue["type"]) => {
    onChange({
      type,
      amount: discount.amount,
    });
  };

  const handleAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    const amount = event.target.value;

    onChange({
      type: discount.type,
      amount: amount === "" ? null : amount,
    });
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  const legendLabel = label
    ? `${label}${required ? " *" : ""}`
    : "\u200B";

  const shellClassName = [
    "discount",
    variant === InputVariant.FIELDSET ? "toolkit-fieldset" : "",
    variant === InputVariant.CLASSIC ? "input-classic" : "",
    isFloating ? "is-floating" : "",
    disabled ? "is-disabled" : "",
    error ? "is-invalid" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const controls = (
    <>
      <div className="discount-type">
        <Dropdown
          placement="bottom-start"
          width="w-36"
          items={typeOptions.map((option) => ({
            label: option.menuLabel,
            disabled,
            onClick: () => handleTypeChange(option.value),
          }))}
        >
          <button
            type="button"
            className={[
              "discount-type-trigger",
              discount.type ? "" : "is-empty",
            ]
              .filter(Boolean)
              .join(" ")}
            disabled={disabled}
          >
            {typeLabel}
          </button>
        </Dropdown>
      </div>

      <Input
        type="number"
        name={amountId}
        value={discount.amount == null ? "" : String(discount.amount)}
        onChange={handleAmountChange}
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
          aria-invalid={Boolean(error) || undefined}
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
              {label} {required && <span className="required">*</span>}
            </label>
          )}
        </div>

        {error && <InputError error={error} />}
      </div>
    );
  }

  if (variant === InputVariant.CLASSIC) {
    return (
      <div className={`relative w-full ${className}`.trim()}>
        <div
          className={shellClassName}
          aria-invalid={Boolean(error) || undefined}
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
              {label} {required && <span className="required">*</span>}
            </label>
          )}
        </div>

        {error && <InputError error={error} />}
      </div>
    );
  }

  return (
    <div className={`relative w-full ${className}`.trim()}>
      {label && (
        <label htmlFor={amountId} className="label">
          {label} {required && <span className="required">*</span>}
        </label>
      )}

      <div className="discount" aria-invalid={Boolean(error) || undefined}>
        {controls}
      </div>

      {error && <InputError error={error} />}
    </div>
  );
};

/*
|--------------------------------------------------------------------------
| Discount
|--------------------------------------------------------------------------
*/

const DiscountInput = <T extends FieldValues>({
  name,
  control,
  label,
  placeholder = "0",
  required = false,
  disabled = false,
  className = "",
  variant = InputVariant.FIELDSET,
}: DiscountProps<T>) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultDiscount as PathValue<T, typeof name>}
      render={({ field, fieldState, formState }) => (
        <DiscountField
          name={name}
          label={label}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={className}
          variant={variant}
          value={field.value}
          onChange={field.onChange}
          fieldError={fieldState.error}
          errors={formState.errors}
        />
      )}
    />
  );
};

export default DiscountInput;
