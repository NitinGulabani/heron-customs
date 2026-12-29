"use client";

import { useState } from "react";
import { Controller, FieldValues } from "react-hook-form";

import { useTheme } from "@/ui/theme";

import InputError from "../error/input-error";
import { TextLength } from "../base/text-length";
import { TextareaType } from "./type";

const Textarea = <T extends FieldValues>({
  name,
  control,
  placeholder,
  label,
  required,
  classes = "w-full",
  error,
  disabled = false,
  readonly = false,
  rows = 4,
  length,
}: TextareaType<T>) => {
  const { textarea } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const fieldError = fieldState.error || error;
        const currentValue = field?.value ?? "";
        const hasValue =
          currentValue !== null &&
          currentValue !== undefined &&
          String(currentValue).length > 0;
        const isFloating = focused || hasValue;

        const rootClassName = [
          "textarea-fieldset",
          disabled ? "is-disabled" : "",
          fieldError ? "is-invalid" : "",
          isFloating ? "is-floating" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const legendLabel = label
          ? `${label}${required ? " *" : ""}`
          : "\u200B";

        const fieldsetPlaceholder =
          isFloating &&
          placeholder &&
          placeholder.trim() !== String(label ?? "").trim()
            ? placeholder
            : "";

        return (
          <div className="relative w-full mb-3">
            <div
              className={rootClassName}
              aria-invalid={fieldError ? "true" : undefined}
            >
              {length && (
                <TextLength
                  limit={length}
                  value={currentValue}
                  vertical="bottom"
                  horizontal="right"
                />
              )}

              <textarea
                {...field}
                rows={rows}
                placeholder={fieldsetPlaceholder}
                onChange={(event) => field.onChange(event.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => {
                  setFocused(false);
                  field.onBlur();
                }}
                disabled={disabled}
                readOnly={readonly}
                id={name}
                aria-invalid={Boolean(fieldError) || undefined}
                className={[
                  textarea.className,
                  classes,
                  "textarea",
                  "textarea-fieldset-control",
                ]
                  .filter(Boolean)
                  .join(" ")}
              />

              <fieldset
                className="textarea-fieldset-outline"
                aria-hidden="true"
              >
                <legend>
                  <span>{legendLabel}</span>
                </legend>
              </fieldset>

              {label && (
                <label
                  htmlFor={name}
                  className={[
                    "textarea-fieldset-label",
                    isFloating ? "is-floating" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {label}
                  {required && <span className="required"> *</span>}
                </label>
              )}
            </div>

            {fieldError && <InputError error={fieldError} />}
          </div>
        );
      }}
    />
  );
};

export default Textarea;
