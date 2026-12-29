import { countries } from "./config/countries";
import type { PhoneCountry, PhoneValue } from "./type";

const DEFAULT_COUNTRY_ISO = "IN";

const defaultCountry: PhoneCountry =
  countries.find((country) => country.iso === DEFAULT_COUNTRY_ISO) ?? countries[0];

const defaultPhoneValue: PhoneValue = {
  code: defaultCountry.code,
  number: "",
};

const countryByIso = new Map(countries.map((country) => [country.iso, country]));

const findCountryByIso = (iso: string) => countryByIso.get(iso);

const findCountryByDialCode = (code: string) =>
  countries.find((country) => country.code === code);

const phoneSelectOptions = countries.map((country) => ({
  label: `${country.name} ${country.code}`,
  value: country.iso,
  description: country.code,
}));

export {
  DEFAULT_COUNTRY_ISO,
  defaultCountry,
  defaultPhoneValue,
  findCountryByIso,
  findCountryByDialCode,
  phoneSelectOptions,
};
