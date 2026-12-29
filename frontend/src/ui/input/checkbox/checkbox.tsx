"use client";

import { Controller, FieldValues } from "react-hook-form";

import { Icon } from "@/ui/icon";

import { InputError } from "../error";
import { CheckboxProps } from "./type";

const Checkbox = <T extends FieldValues>({
  name,
  control,
  value = false,
  onChange,
  label,
  required,
  disabled = false,
  className = "",
}: CheckboxProps<T>) => {
  const renderCheckbox = (
    checked = false,
    handleChange?: (value: boolean) => void,
    error?: { type: string; message?: string },
  ) => {
    const toggle = () => {
      if (disabled) return;
      handleChange?.(!checked);
    };

    return (
      <div className={`checkbox-wrapper ${className}`.trim()}>
        <div className="checkbox-field">
          <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            aria-disabled={disabled || undefined}
            disabled={disabled}
            className={[
              "checkbox",
              checked ? "checkbox-checked" : "checkbox-unchecked",
              disabled ? "checkbox-disabled" : "",
              error ? "checkbox-error" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={toggle}
          >
            {checked && <Icon icon="check" className="checkbox-icon" />}
          </button>

          {label && (
            <label
              className={[
                "checkbox-label",
                disabled ? "checkbox-label-disabled" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={toggle}
            >
              {label}
              {required && <span className="required"> *</span>}
            </label>
          )}
        </div>

        {error && <InputError error={error} />}
      </div>
    );
  };

  if (name && control) {
    return (
      <Controller
        name={name}
        control={control}
        rules={
          required
            ? {
                validate: (checked) =>
                  checked === true || "This field is required",
              }
            : undefined
        }
        render={({ field, fieldState }) =>
          renderCheckbox(
            Boolean(field.value),
            (checked: boolean) => {
              field.onChange(checked);
              onChange?.(checked);
            },
            fieldState.error,
          )
        }
      />
    );
  }

  return renderCheckbox(Boolean(value), onChange);
};

export default Checkbox;
