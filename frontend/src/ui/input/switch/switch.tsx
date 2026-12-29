"use client";

import { Controller, FieldValues } from "react-hook-form";

import { InputError } from "../error";
import { SwitchProps } from "./type";

const Switch = <T extends FieldValues>({
  name,
  control,
  value = false,
  onChange,
  label,
  required,
  disabled = false,
}: SwitchProps<T>) => {
  const renderSwitch = (
    checked = false,
    handleChange?: (value: boolean) => void,
    error?: { type: string; message?: string },
  ) => {
    const toggle = () => {
      if (disabled) {
        return;
      }

      handleChange?.(!checked);
    };

    return (
      <div className="switch-wrapper">
        <div className="switch-field">
          <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-disabled={disabled || undefined}
            disabled={disabled}
            className={[
              "switch",
              checked ? "switch-on" : "switch-off",
              disabled ? "switch-disabled" : "",
              error ? "switch-error" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={toggle}
          >
            <span className="switch-thumb" />
          </button>

          {label && (
            <label
              className={[
                "switch-label",
                disabled ? "switch-label-disabled" : "",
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
        render={({ field, fieldState }) =>
          renderSwitch(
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

  return renderSwitch(Boolean(value), onChange);
};

export default Switch;
