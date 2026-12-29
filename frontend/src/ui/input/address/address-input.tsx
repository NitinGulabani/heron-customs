"use client";

import { useMemo } from "react";
import { useWatch } from "react-hook-form";
import { State, City } from "country-state-city";

import { Input } from "../base";
import { Select } from "../select";
import { AddressInputProps } from "./type";
import { countries } from "./countries";

const AddressInput: React.FC<AddressInputProps> = ({
  name,
  control,
  label,
  required,
}) => {
  const country = useWatch({
    control,
    name: `${name}.countryCode`,
  });
  console.log("country", country);
  const state = useWatch({
    control,
    name: `${name}.state`,
  });

  const city = useWatch({
    control,
    name: `${name}.city`,
  });

  const countryOptions = useMemo(() => {
    return countries.map((country) => ({
      label: country.name,
      value: country.shortCode,
    }));
  }, []);

  const stateOptions = useMemo(() => {
    if (!country) return [];

    return State.getStatesOfCountry(country).map(({ name, isoCode }) => ({
      label: name,
      value: isoCode,
    }));
  }, [country]);

  const cityOptions = useMemo(() => {
    if (!country || !state) return [];

    return City.getCitiesOfState(country, state).map(({ name }) => ({
      label: name,
      value: name,
    }));
  }, [country, state]);

  const fields = (
    <div className="grid grid-cols-1 gap-7 py-2 sm:grid-cols-2 lg:grid-cols-3">
      <Input
        name={`${name}.addressLine1`}
        control={control}
        label="Address Line 1"
        placeholder="House / Flat No., Street Name"
        required={required}
      />

      <Input
        name={`${name}.addressLine2`}
        control={control}
        label="Address Line 2"
        placeholder="Apartment, suite, unit, building (optional)"
      />

      <Select
        name={`${name}.countryCode`}
        searchable
        control={control}
        label="Country"
        required={required}
        options={countryOptions}
        placeholder="Select country"
      />

      <Select
        name={`${name}.state`}
        searchable
        control={control}
        label="State"
        options={stateOptions}
        placeholder="Select state"
        disabled={!country}
      />

      <Select
        name={`${name}.city`}
        searchable
        control={control}
        label="City"
        options={cityOptions}
        placeholder="Select city"
        disabled={!state}
      />

      <Input
        name={`${name}.postalCode`}
        control={control}
        label="Pincode"
        placeholder="Postal Code"
      />
    </div>
  );

  if (!label) {
    return fields;
  }

  return (
    <fieldset className="min-w-0 rounded-lg border border-border px-4 pb-3 pt-1">
      <legend className="px-2 text-sm font-semibold">
        {label}
        {required && <span className="required ml-1">*</span>}
      </legend>

      {fields}
    </fieldset>
  );
};

export default AddressInput;
