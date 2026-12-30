import { DateTime } from "luxon";
import { NumberStyle, parseNumber, WeightUnit } from "./decimal";

// A value with how sure the reader is of it, from 0 to 1
type Read<T> = { value: T; confidence: number };

const NUMBER = String.raw`\d[\d.,'’]*\d|\d`;
const SPACED_NUMBER = String.raw`\d{1,3}(?: \d{3})+(?:[.,]\d{1,3})?`;

// ---------- Weights ----------

const UNIT =
  "kgs?|kilograms?|kilogrammes?|kilos?|lbs?|pounds?|metric tons?|metric tonnes?|tonnes?|tons?|mt|t";

const WEIGHT = new RegExp(`^(${SPACED_NUMBER}|${NUMBER})\\s*(${UNIT})\\b\\.?$`, "i");
const WEIGHT_ANYWHERE = new RegExp(`(?<![\\d.,])(${SPACED_NUMBER}|${NUMBER})\\s*(${UNIT})\\b`, "i");

const toUnit = (text: string): WeightUnit => {
  const unit = text.toLowerCase();
  if (unit.startsWith("k")) return "kg";
  return unit.startsWith("l") || unit.startsWith("p") ? "lb" : "t";
};

const findUnit = (text: string): WeightUnit | null => {
  const match = new RegExp(`(?:^|[\\s(/])(${UNIT})\\b`, "i").exec(text);
  return match ? toUnit(match[1]) : null;
};

type Weight = { value: string; unit: WeightUnit };

const readWeight = (text: string, style: NumberStyle, anywhere = false): Read<Weight> | null => {
  const match = (anywhere ? WEIGHT_ANYWHERE : WEIGHT).exec(text.trim());
  const number = match && parseNumber(match[1], style);
  if (!match || !number) return null;

  // "ton" can also be a US short ton
  const isTon = /^tons?$/i.test(match[2]);
  return {
    value: { value: number.value, unit: toUnit(match[2]) },
    confidence: isTon ? 0.6 : number.ambiguous ? 0.65 : 0.97,
  };
};

// ---------- Currencies ----------

const codes = new Set(Intl.supportedValuesOf("currency"));

// Longest first, so that "US$" is not read as "$"
const SYMBOLS: [string, string, number][] = [
  ["US$", "USD", 0.95],
  ["CA$", "CAD", 0.95],
  ["AU$", "AUD", 0.95],
  ["HK$", "HKD", 0.95],
  ["NZ$", "NZD", 0.95],
  ["NT$", "TWD", 0.95],
  ["C$", "CAD", 0.9],
  ["A$", "AUD", 0.9],
  ["S$", "SGD", 0.9],
  ["R$", "BRL", 0.9],
  ["€", "EUR", 0.95],
  ["£", "GBP", 0.9],
  ["₹", "INR", 0.95],
  ["₩", "KRW", 0.95],
  ["₫", "VND", 0.95],
  ["₺", "TRY", 0.95],
  ["฿", "THB", 0.95],
  ["¥", "JPY", 0.6], // also the Chinese yuan
  ["$", "USD", 0.6], // also many other dollars
];

const NAMES: [RegExp, string][] = [
  [/^(us|u\.s\.|united states) dollars?/i, "USD"],
  [/^euros?\b/i, "EUR"],
  [/^(pounds? sterling|british pounds?)/i, "GBP"],
  [/^(japanese )?yen\b/i, "JPY"],
  [/^(chinese yuan|yuan|renminbi|rmb)\b/i, "CNY"],
  [/^indian rupees?/i, "INR"],
  [/^swiss francs?/i, "CHF"],
];

const readCurrency = (text: string): Read<string> | null => {
  for (const [code] of text.matchAll(/(?<![A-Za-z])[A-Z]{3}(?![A-Za-z])/g)) {
    if (codes.has(code)) return { value: code, confidence: 0.97 };
  }

  for (const [name, code] of NAMES) {
    if (name.test(text.trim())) return { value: code, confidence: 0.9 };
  }

  const symbol = SYMBOLS.find(([sign]) => text.includes(sign));
  return symbol ? { value: symbol[1], confidence: symbol[2] } : null;
};

// ---------- Money ----------

const SIGN = String.raw`(?:[A-Z]{3}|[A-Z]{0,2}[$€£₹₩₫₺฿¥])`;
const MONEY = new RegExp(`^(${SIGN})?\\s*(${SPACED_NUMBER}|${NUMBER})(?:[.,]?-)?\\s*(${SIGN})?$`);

type Money = { value: string; currency: Read<string> | null; hasCents: boolean };

const readMoney = (text: string, style: NumberStyle): Read<Money> | null => {
  const match = MONEY.exec(text.trim());
  const number = match && parseNumber(match[2], style);
  if (!match || !number) return null;

  const sign = match[1] ?? match[3];
  const currency = sign ? readCurrency(sign) : null;
  // Three letters that are not a currency, such as "PCS"
  if (sign && !currency) return null;

  const hasCents = /\.\d{1,2}$/.test(number.value);
  return {
    value: { value: number.value, currency, hasCents },
    confidence: number.ambiguous ? 0.6 : currency || hasCents ? 0.95 : 0.8,
  };
};

// ---------- Tariff codes ----------

// With spaces only as 8 or 10 digits, because "1500 210 kg" is a quantity and a weight
const HS_GROUPED = String.raw`(?:\d{4}\.\d{2}(?:\.?\d{2}){0,2}(?:\.?\d)?|\d{4} \d{2} \d{2}(?: \d{2})?)`;
const HS_CODE = new RegExp(`^(?:HS\\s*)?(${HS_GROUPED}|\\d{6,10})$`, "i");

const readHsCode = (text: string): Read<string> | null => {
  const match = HS_CODE.exec(text.trim());
  const code = match?.[1].replace(/\D/g, "");
  // Chapters are 01 to 99
  if (!code || code.length < 6 || code.length > 10 || code.startsWith("00")) return null;

  return { value: code, confidence: code.length % 2 ? 0.7 : 0.97 };
};

// ---------- Dates ----------

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH =
  "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const WEEKDAY = /^(?:mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?|sun)(?:day)?,?\s+/i;

const toDay = (year: string, month: number, day: string) => {
  const fullYear = year.length === 2 ? 2000 + Number(year) : Number(year);
  const date = DateTime.utc(fullYear, month, Number(day));
  return date.isValid && fullYear >= 2000 && fullYear < 2100 ? date.toISODate() : null;
};

const monthNumber = (name: string) => MONTHS.indexOf(name.slice(0, 3).toLowerCase()) + 1;

// "2026-11-22", or null when the text does not start with a date
const readDate = (input: string): Read<string> | null => {
  const text = input.trim().replace(WEEKDAY, "");
  const build = (value: string | null, confidence: number, year: string) => {
    return value ? { value, confidence: year.length === 2 ? confidence - 0.25 : confidence } : null;
  };

  const iso = /^(\d{4})([-/.])(\d{1,2})\2(\d{1,2})(?!\d)/.exec(text);
  if (iso) return build(toDay(iso[1], Number(iso[3]), iso[4]), 0.98, iso[1]);

  const named = new RegExp(
    `^(\\d{1,2})(?:st|nd|rd|th)?(?: of)?[\\s\\-./]*${MONTH}\\.?,?[\\s\\-./]*(\\d{4}|\\d{2})(?!\\d)`,
    "i",
  ).exec(text);
  if (named) return build(toDay(named[3], monthNumber(named[2]), named[1]), 0.97, named[3]);

  const monthFirst = new RegExp(
    `^${MONTH}\\.?[\\s\\-]*(\\d{1,2})(?:st|nd|rd|th)?,?[\\s\\-]+(\\d{4})(?!\\d)`,
    "i",
  ).exec(text);
  if (monthFirst) {
    return build(toDay(monthFirst[3], monthNumber(monthFirst[1]), monthFirst[2]), 0.97, monthFirst[3]);
  }

  const numeric = /^(\d{1,2})([-/.])(\d{1,2})\2(\d{4}|\d{2})(?!\d)/.exec(text);
  if (!numeric) return null;

  const [, first, separator, second, year] = numeric;
  if (Number(second) > 12) return build(toDay(year, Number(first), second), 0.9, year);
  if (Number(first) > 12) return build(toDay(year, Number(second), first), 0.9, year);
  // 05/10 can be 5 October or 10 May. Dots are only used day first.
  const confidence = first === second ? 0.95 : separator === "." ? 0.85 : 0.5;
  return build(toDay(year, Number(second), first), confidence, year);
};

export {
  findUnit,
  readCurrency,
  readDate,
  readHsCode,
  readMoney,
  readWeight,
  HS_GROUPED,
  NUMBER,
  SIGN,
  UNIT,
};
export type { Read };
