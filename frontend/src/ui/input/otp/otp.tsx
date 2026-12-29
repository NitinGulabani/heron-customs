"use client";

import { useEffect, useRef, KeyboardEvent, ClipboardEvent } from "react";
import { Controller, FieldValues } from "react-hook-form";

import { OtpInputProps } from "./type";
import { InputError } from "../error";

const OtpInput = <T extends FieldValues>({ name, control, length = 6, disabled }: OtpInputProps<T>) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <OtpField value={field.value ?? ""} onChange={field.onChange} length={length} disabled={disabled} error={fieldState.error} />
      )}
    />
  );
};

type FieldProps = {
  value: string;
  onChange: (value: string) => void;
  length: number;
  disabled?: boolean;
  error?: any;
};

function OtpField({ value, onChange, length, disabled, error }: FieldProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const otp = value.padEnd(length, "").slice(0, length).split("");

  useEffect(() => {
    if (!value) {
      refs.current[0]?.focus();
    }
  }, []);

  const update = (index: number, digit: string) => {
    if (!/^\d?$/.test(digit)) return;

    const next = [...otp];
    next[index] = digit;

    onChange(next.join("").trim());

    if (digit && index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    switch (e.key) {
      case "Backspace":
        if (otp[index]) {
          const next = [...otp];
          next[index] = "";
          onChange(next.join("").trim());
          return;
        }

        if (index > 0) {
          refs.current[index - 1]?.focus();

          const next = [...otp];
          next[index - 1] = "";
          onChange(next.join("").trim());
        }
        break;

      case "ArrowLeft":
        if (index > 0) refs.current[index - 1]?.focus();
        break;

      case "ArrowRight":
        if (index < length - 1) refs.current[index + 1]?.focus();
        break;
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);

    onChange(pasted);

    const focusIndex = Math.min(pasted.length, length - 1);

    refs.current[focusIndex]?.focus();
  };

  return (
    <div className="relative w-full">
      <div className="otp">
        {Array.from({ length }).map((_, index) => (
          <input
            key={index}
            ref={(el) => {
              refs.current[index] = el;
            }}
            value={otp[index] || ""}
            disabled={disabled}
            maxLength={1}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-invalid={Boolean(error) || undefined}
            onPaste={onPaste}
            onChange={(e) => update(index, e.target.value)}
            onKeyDown={(e) => onKeyDown(e, index)}
            className="input"
          />
        ))}
      </div>

      {error && <InputError error={error} />}
    </div>
  );
}

export default OtpInput;
