
import { Controller, FieldValues } from "react-hook-form";

import { InputError } from "../error";

import { pickerHex, swatchColor } from "./helper";
import { ColorPickerProps } from "./type";

const fallbackPicker = "#ffffff";

const ColorPicker = <T extends FieldValues>({
  name,
  control,
  value = "",
  onChange,
  label,
  placeholder = "#000000",
  required,
  disabled = false,
  error,
}: ColorPickerProps<T>) => {
  const renderPicker = (current = "", handleChange?: (value: string) => void, handleBlur?: () => void, fieldError?: { message?: string }) => {
    const resolvedError = fieldError
      ? { type: "validate", message: fieldError.message }
      : typeof error === "string"
        ? { type: "validate", message: error }
        : error
          ? { type: error.type ?? "validate", message: error.message }
          : undefined;
    const text = current ?? "";
    const pickerValue = pickerHex(text) ?? fallbackPicker;
    const preview = swatchColor(text);

    const commit = (next: string) => {
      handleChange?.(next);
    };

    const blur = () => {
      handleBlur?.();

      const normalized = pickerHex(text);

      if (!normalized) {
        return;
      }

      if (/^#[0-9a-f]{3}$/i.test(text.trim()) || /^#[0-9a-f]{6}$/i.test(text.trim())) {
        if (text.trim().toLowerCase() !== normalized) {
          commit(normalized);
        }
      }
    };

    return (
      <div className="relative w-full">
        {label && (
          <label htmlFor={name} className="label">
            {label}
            {required && <span className="required"> *</span>}
          </label>
        )}

        <div className={["color-picker", disabled ? "is-disabled" : "", resolvedError ? "is-invalid" : ""].filter(Boolean).join(" ")} aria-invalid={Boolean(resolvedError) || undefined}>
          <label className="color-picker-swatch" style={{ background: preview ?? "var(--muted)" }}>
            <input type="color" value={pickerValue} disabled={disabled} aria-label={label ? `Pick ${label}` : "Pick color"} onChange={(event) => commit(event.target.value)} />
          </label>

          <input
            id={name}
            className="input"
            type="text"
            value={text}
            placeholder={placeholder}
            disabled={disabled}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-invalid={Boolean(resolvedError) || undefined}
            onChange={(event) => commit(event.target.value)}
            onBlur={blur}
          />
        </div>

        {resolvedError && <InputError error={resolvedError} />}
      </div>
    );
  };

  if (name && control) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => renderPicker(field.value ?? "", field.onChange, field.onBlur, fieldState.error)}
      />
    );
  }

  return renderPicker(value, onChange);
};

export default ColorPicker;
