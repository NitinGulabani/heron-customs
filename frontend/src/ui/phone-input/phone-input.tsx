"use client";

import { ChangeEvent, useState } from "react";
import {
  Controller,
  FieldError,
  FieldValues,
  get,
  PathValue,
} from "react-hook-form";

import { Image } from "@/ui/image";
import { Input } from "@/ui/input/base";
import { InputVariant } from "@/ui/input/base/enum";
import { InputError } from "@/ui/input/error";
import { Select } from "@/ui/input/select";

import { getFlagSrc } from "./assets/flags";
import {
  defaultCountry,
  defaultPhoneValue,
  findCountryByDialCode,
  findCountryByIso,
  phoneSelectOptions,
} from "./constant";

import type { PhoneCountry, PhoneInputProps, PhoneValue } from "./type";

/*
|--------------------------------------------------------------------------
| Error
|--------------------------------------------------------------------------
*/

const getFieldError = (error: unknown): FieldError | undefined => {
  if (!error || typeof error !== "object") {
    return undefined;
  }

  if ("message" in error && typeof error.message === "string") {
    return error as FieldError;
  }

  return undefined;
};

/*
|--------------------------------------------------------------------------
| Phone Value
|--------------------------------------------------------------------------
*/

const toPhoneValue = (value: unknown): PhoneValue => {
  if (!value || typeof value !== "object") {
    return defaultPhoneValue;
  }

  const phone = value as Partial<PhoneValue>;

  return {
    code: phone.code || defaultPhoneValue.code,
    number: phone.number ?? "",
  };
};

/*
|--------------------------------------------------------------------------
| Country Flag
|--------------------------------------------------------------------------
*/

const CountryFlag = ({
  country,
  alt,
}: {
  country: PhoneCountry;
  alt: string;
}) => (
  <span className="phone-flag">
    <Image
      src={getFlagSrc(country.iso)}
      alt={alt}
      className="h-full w-full object-cover"
    />
  </span>
);

/*
|--------------------------------------------------------------------------
| Phone Input
|--------------------------------------------------------------------------
*/

const PhoneInput = <T extends FieldValues>({
  name,
  control,
  placeholder = "Enter Phone Number",
  label,
  required = false,
  disabled = false,
  className = "",
}: PhoneInputProps<T>) => {
  const [iso, setIso] = useState(defaultCountry.iso);

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultPhoneValue as PathValue<T, typeof name>}
      render={({ field, fieldState, formState }) => {
        const value = toPhoneValue(field.value);

        const matchedIso =
          findCountryByIso(iso)?.code === value.code
            ? iso
            : (findCountryByDialCode(value.code)?.iso ?? defaultCountry.iso);

        const selectedCountry = findCountryByIso(matchedIso) ?? defaultCountry;

        /*
        |--------------------------------------------------------------------------
        | Error
        |--------------------------------------------------------------------------
        |
        | Supports:
        | phone
        | phone.code
        | phone.number
        |
        | But all of them are displayed as one normal field error.
        |
        */

        const error =
          getFieldError(get(formState.errors, `${String(name)}.number`)) ||
          getFieldError(get(formState.errors, `${String(name)}.code`)) ||
          getFieldError(fieldState.error);

        const numberId = `${String(name)}.number`;

        /*
        |--------------------------------------------------------------------------
        | Country Change
        |--------------------------------------------------------------------------
        */

        const handleCountryChange = (nextIso: string | string[] | null) => {
          if (typeof nextIso !== "string") {
            return;
          }

          const country = findCountryByIso(nextIso);

          if (!country) {
            return;
          }

          setIso(country.iso);

          field.onChange({
            code: country.code,
            number: value.number,
          } satisfies PhoneValue);
        };

        /*
        |--------------------------------------------------------------------------
        | Number Change
        |--------------------------------------------------------------------------
        */

        const handleNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
          field.onChange({
            code: value.code,
            number: event.target.value.replace(/\D/g, ""),
          } satisfies PhoneValue);
        };

        /*
        |--------------------------------------------------------------------------
        | Placeholder
        |--------------------------------------------------------------------------
        |
        | Label is temporarily hidden so NORMAL phone height matches FIELDSET
        | neighbors. Required is shown in the placeholder instead.
        |
        */

        const basePlaceholder = placeholder || label || "Phone number";
        const resolvedPlaceholder =
          required && !basePlaceholder.trim().endsWith("*")
            ? `${basePlaceholder} *`
            : basePlaceholder;

        return (
          <div className={`relative w-full flex items-end ${className}`.trim()}>
            {/*
            {label && (
              <label htmlFor={numberId} className="label">
                {label} {required && <span className="required">*</span>}
              </label>
            )}
            */}

            <div
              className="phone"
              aria-label={
                label
                  ? `${label}${required ? " required" : ""}`
                  : resolvedPlaceholder
              }
              aria-invalid={Boolean(error) || undefined}
            >
              <Select
                searchable
                disabled={disabled}
                options={phoneSelectOptions}
                value={selectedCountry.iso}
                onChange={handleCountryChange}
                variant={InputVariant.NORMAL}
                className="phone-code"
                renderValue={() => (
                  <span className="phone-code-value">
                    <CountryFlag
                      country={selectedCountry}
                      alt={selectedCountry.name}
                    />

                    <span className="phone-dial">{selectedCountry.code}</span>
                  </span>
                )}
                renderOption={(option) => {
                  const country =
                    findCountryByIso(option.value) ?? defaultCountry;

                  return (
                    <div className="phone-option">
                      <CountryFlag country={country} alt="" />

                      <span className="phone-dial">{country.code}</span>
                    </div>
                  );
                }}
              />

              <Input
                type="tel"
                name={numberId}
                value={value.number}
                onChange={handleNumberChange}
                placeholder={resolvedPlaceholder}
                disabled={disabled}
                variant={InputVariant.NORMAL}
                className="phone-number-input"
              />
            </div>
            {/* <div className="absolute"> */}
            {error && <InputError error={error} />}
            {/* </div> */}
          </div>
        );
      }}
    />
  );
};

export default PhoneInput;
