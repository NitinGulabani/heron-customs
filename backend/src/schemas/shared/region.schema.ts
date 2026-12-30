import { z } from "zod";
import { IANAZone } from "luxon";

const currencies = new Set(Intl.supportedValuesOf("currency"));
const countries = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });

const timezoneSchema = z
  .string()
  .trim()
  .max(64)
  .refine(
    (value) => /^[A-Za-z]/.test(value) && IANAZone.isValidZone(value),
    "Choose a valid timezone",
  );

const currencySchema = z
  .string()
  .trim()
  .toUpperCase()
  .refine((value) => currencies.has(value), "Choose a valid currency");

const countrySchema = z
  .string()
  .trim()
  .toUpperCase()
  .refine(
    (value) => /^[A-Z]{2}$/.test(value) && value !== "ZZ" && !!countries.of(value),
    "Choose a valid country",
  );

export { timezoneSchema, currencySchema, countrySchema };
