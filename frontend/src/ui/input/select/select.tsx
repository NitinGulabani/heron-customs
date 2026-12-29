"use client";

import { Controller, FieldValues } from "react-hook-form";

import SelectBase from "./_base";
import { FormSelectProps, SelectProps, StandaloneSelectProps } from "./type";

const Select = <
  TFieldValues extends FieldValues = FieldValues,
  TValue extends string | number = string,
>(
  props: SelectProps<TFieldValues, TValue>,
) => {
  if ("control" in props && "name" in props) {
    const {
      control,
      name,
      multiple,
      autoSelect = true,
      onChange,
      ...rest
    } = props as FormSelectProps<TFieldValues, TValue>;

    return (
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <SelectBase<TValue>
            {...rest}
            autoSelect={autoSelect}
            name={name}
            multiple={multiple}
            value={
              multiple
                ? (field.value ?? [])
                : field.value === "" || field.value === undefined
                  ? null
                  : field.value
            }
            onChange={(value) => {
              const normalizedValue =
                value === "" || value === undefined ? null : value;

              field.onChange(normalizedValue);
              onChange?.(normalizedValue as TValue);
            }}
            error={fieldState.error}
          />
        )}
      />
    );
  }

  return <SelectBase<TValue> {...(props as StandaloneSelectProps<TValue>)} />;
};

export default Select;
