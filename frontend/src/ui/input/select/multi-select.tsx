"use client";

import { Controller, type FieldValues } from "react-hook-form";

import { InputError } from "../error";
import type { SelectOption } from "./type";

type MultiSelectProps<TFieldValues extends FieldValues = FieldValues, TValue extends string | number = string> = {
    options: SelectOption<TValue>[];
    label?: string;
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;

    name: any;
    control: any;
};

const MultiSelect = <TFieldValues extends FieldValues = FieldValues, TValue extends string | number = string>({
    options,
    label,
    required,
    disabled,
    name,
    control,
}: MultiSelectProps<TFieldValues, TValue>) => {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <div className="relative w-full">
                    {label && (
                        <label className="label">
                            {label} {required && <span className="required">*</span>}
                        </label>
                    )}

                    <select
                        multiple
                        disabled={disabled}
                        value={(field.value ?? []) as any}
                        aria-invalid={Boolean(fieldState.error) || undefined}
                        onChange={(e) => {
                            const selected = Array.from(e.currentTarget.selectedOptions).map((opt) => opt.value) as any;
                            field.onChange(selected);
                        }}
                        className="input text-sm transition-all duration-200 w-full min-h-11"
                    >
                        {options.map((option) => (
                            <option key={String(option.value)} value={String(option.value)} disabled={option.disabled}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    {fieldState?.error && <InputError error={fieldState.error} />}
                </div>
            )}
        />
    );
};

export default MultiSelect;

