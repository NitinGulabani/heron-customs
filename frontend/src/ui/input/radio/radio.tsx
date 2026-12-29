"use client";

import { Controller, FieldValues } from "react-hook-form";

import { InputError } from "../error";
import { RadioProps } from "./type";

const Radio = <T extends FieldValues>({
  name,
  control,
  value = null,
  optionValue,
  onChange,
  label,
  required,
  disabled = false,
  className = "",
}: RadioProps<T>) => {
  const renderRadio = (
    selected: string | number | boolean | null = null,
    handleChange?: (value: string | number | boolean) => void,
    error?: { type: string; message?: string },
  ) => {
    const checked = selected === optionValue;

    const select = () => {
      if (disabled) return;
      handleChange?.(optionValue);
    };

    return (
      <div className={`radio-wrapper ${className}`.trim()}>
        <div className="radio-field">
          <button
            type="button"
            role="radio"
            aria-checked={checked}
            aria-disabled={disabled || undefined}
            disabled={disabled}
            className={[
              "radio",
              checked ? "radio-checked" : "radio-unchecked",
              disabled ? "radio-disabled" : "",
              error ? "radio-error" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={select}
          >
            {checked && <span className="radio-dot" />}
          </button>

          {label && (
            <label
              className={[
                "radio-label",
                disabled ? "radio-label-disabled" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={select}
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
        rules={required ? { required: "This field is required" } : undefined}
        render={({ field, fieldState }) =>
          renderRadio(
            field.value ?? null,
            (next) => {
              field.onChange(next);
              onChange?.(next);
            },
            fieldState.error,
          )
        }
      />
    );
  }

  return renderRadio(value, onChange);
};

export default Radio;
