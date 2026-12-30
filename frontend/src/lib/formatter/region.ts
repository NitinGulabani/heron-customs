import { getCountries } from "libphonenumber-js";

import { SelectOption } from "@/ui/input";

const names = new Intl.DisplayNames(["en"], { type: "region" });
const currencyNames = new Intl.DisplayNames(["en"], { type: "currency" });

const formatCountryCode = (code?: string | null) => {
  return code ? (names.of(code) ?? code) : "-";
};

const byLabel = (a: SelectOption, b: SelectOption) =>
  a.label.localeCompare(b.label);

const countryOptions = (): SelectOption[] =>
  getCountries()
    .map((code) => ({ value: code, label: formatCountryCode(code) }))
    .sort(byLabel);

const currencyOptions = (): SelectOption[] =>
  Intl.supportedValuesOf("currency").map((code) => ({
    value: code,
    label: `${code} - ${currencyNames.of(code) ?? code}`,
  }));

/** Browsers list some zones under old names, so the saved one is always added. */
const timezoneOptions = (current?: string): SelectOption[] => {
  const zones = new Set([
    "UTC",
    ...(current ? [current] : []),
    ...Intl.supportedValuesOf("timeZone"),
  ]);

  return [...zones].map((zone) => ({ value: zone, label: zone }));
};

export { formatCountryCode, countryOptions, currencyOptions, timezoneOptions };
