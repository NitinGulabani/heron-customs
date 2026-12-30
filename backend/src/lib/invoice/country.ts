import { Read } from "./values";

const display = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

const normalise = (text: string) => {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z ]/g, "")
    .replace(/^the /, "")
    .replace(/\s+/g, " ")
    .trim();
};

const names = new Map<string, string>();
const knownCodes = new Set<string>();

for (const first of letters) {
  for (const second of letters) {
    const code = first + second;
    const name = display.of(code);
    // Withdrawn codes share a name with the current one, such as "UK" and "GB"
    const isCurrent = new Intl.Locale(`und-${code}`).region === code;
    if (!name || !isCurrent || ["ZZ", "EU", "EZ", "UN", "XA", "XB"].includes(code)) continue;
    knownCodes.add(code);
    names.set(normalise(name), code);
  }
}

const aliases: Record<string, string> = {
  usa: "US",
  us: "US",
  "united states of america": "US",
  uk: "GB",
  "great britain": "GB",
  england: "GB",
  prc: "CN",
  "pr china": "CN",
  "p r china": "CN",
  "china mainland": "CN",
  "peoples republic of china": "CN",
  "hong kong": "HK",
  macau: "MO",
  korea: "KR",
  "republic of korea": "KR",
  "korea republic of": "KR",
  "viet nam": "VN",
  turkey: "TR",
  turkiye: "TR",
  "czech republic": "CZ",
  holland: "NL",
  "russian federation": "RU",
  uae: "AE",
  "ivory coast": "CI",
  burma: "MM",
  myanmar: "MM",
  "taiwan roc": "TW",
};

for (const [name, code] of Object.entries(aliases)) names.set(name, code);

const readCountry = (input: string): Read<string> | null => {
  const text = input.replace(/[.;,\s]+$/, "").trim();
  if (/^[A-Z]{2}$/.test(text) && text !== "UK") {
    return knownCodes.has(text) ? { value: text, confidence: 0.9 } : null;
  }

  const whole = names.get(normalise(text.replace(/\(.*?\)/g, " ")));
  if (whole) return { value: whole, confidence: 0.97 };

  // "Shenzhen, China"
  const last = text.includes(",") ? names.get(normalise(text.split(",").at(-1) ?? "")) : undefined;
  return last ? { value: last, confidence: 0.8 } : null;
};

export { readCountry };
