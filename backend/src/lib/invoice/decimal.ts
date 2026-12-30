// Exact decimal arithmetic on text. Money and weights never become floats.

type NumberStyle = "dot" | "comma"; // the decimal separator

type ParsedNumber = {
  value: string; // "1234.50"
  ambiguous: boolean; // "1.250" can be 1.25 or 1250
};

const WEIGHT_UNITS = {
  kg: { factor: 1n, scale: 0 },
  t: { factor: 1000n, scale: 0 },
  lb: { factor: 45359237n, scale: 8 },
} as const;

type WeightUnit = keyof typeof WEIGHT_UNITS;

const DECIMAL = /^(\d+)(?:\.(\d+))?$/;

const split = (value: string) => {
  const match = DECIMAL.exec(value);
  if (!match) throw new Error(`Not a decimal: ${value}`);

  const fraction = match[2] ?? "";
  return { units: BigInt(match[1] + fraction), scale: fraction.length };
};

const format = (units: bigint, scale: number) => {
  const digits = units.toString().padStart(scale + 1, "0");
  return scale === 0 ? digits : `${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
};

// Rounds half up
const rescale = (units: bigint, from: number, to: number) => {
  if (to >= from) return units * 10n ** BigInt(to - from);

  const divisor = 10n ** BigInt(from - to);
  return (units + divisor / 2n) / divisor;
};

const toScale = (value: string, scale: number) => {
  const { units, scale: from } = split(value);
  return format(rescale(units, from, scale), scale);
};

const add = (values: string[], scale: number) => {
  const total = values.reduce((sum, value) => {
    const { units, scale: from } = split(value);
    return sum + rescale(units, from, scale);
  }, 0n);
  return format(total, scale);
};

const multiply = (a: string, b: string, scale: number) => {
  const [first, second] = [split(a), split(b)];
  return format(rescale(first.units * second.units, first.scale + second.scale, scale), scale);
};

const compare = (a: string, b: string) => {
  const scale = Math.max(split(a).scale, split(b).scale);
  const difference = split(toScale(a, scale)).units - split(toScale(b, scale)).units;
  return difference === 0n ? 0 : difference > 0n ? 1 : -1;
};

// Kilograms with three decimals, whatever unit the invoice used
const toKilograms = (value: string, unit: WeightUnit) => {
  const { units, scale } = split(value);
  const conversion = WEIGHT_UNITS[unit];
  return format(rescale(units * conversion.factor, scale + conversion.scale, 3), 3);
};

const fitsColumn = (value: string, integerDigits: number) => {
  return value.split(".")[0].replace(/^0+/, "").length <= integerDigits;
};

const cleanInteger = (value: string) => value.replace(/^0+(?=\d)/, "");

const parseNumber = (text: string, style: NumberStyle = "dot"): ParsedNumber | null => {
  const compact = text.trim().replace(/[\s'’]/g, "");
  if (!/^\d[\d.,]*$/.test(compact) || /[.,]$/.test(compact)) return null;

  const lastDot = compact.lastIndexOf(".");
  const lastComma = compact.lastIndexOf(",");

  const build = (decimal: "." | "," | null, ambiguous = false): ParsedNumber | null => {
    const position = decimal ? compact.lastIndexOf(decimal) : compact.length;
    const integer = compact.slice(0, position);
    const fraction = decimal ? compact.slice(position + 1) : "";
    // Groups of three, or Indian groups such as 1,00,000
    const grouped = /^\d+$|^\d{1,3}([.,]\d{3})+$|^\d{1,2}(,\d{2})+,\d{3}$/;
    if (!grouped.test(integer) || (decimal && integer.includes(decimal))) return null;

    const digits = cleanInteger(integer.replace(/[.,]/g, ""));
    return { value: fraction ? `${digits}.${fraction}` : digits, ambiguous };
  };

  if (lastDot < 0 && lastComma < 0) return build(null);
  if (lastDot >= 0 && lastComma >= 0) return build(lastDot > lastComma ? "." : ",");

  const separator = lastDot >= 0 ? "." : ",";
  if (compact.indexOf(separator) !== compact.lastIndexOf(separator)) return build(null);

  const [before, after] = compact.split(separator);
  const canGroup = after.length === 3 && before.length <= 3 && !before.startsWith("0");
  if (!canGroup) return build(separator);

  const isDecimal = (separator === ".") === (style === "dot");
  return isDecimal ? build(separator, true) : build(null, separator === ".");
};

// "27.000,00" and "27,50" show that the document uses decimal commas
const detectNumberStyle = (text: string): NumberStyle => {
  const commas = text.match(/(?<![\d.,])\d{1,3}(?:[. ]?\d{3})*,\d{1,2}(?![\d.,])/g)?.length ?? 0;
  const dots = text.match(/(?<![\d.,])\d{1,3}(?:,\d{3})*\.\d{1,2}(?![\d.,])/g)?.length ?? 0;
  return commas > dots ? "comma" : "dot";
};

export { add, compare, detectNumberStyle, fitsColumn, multiply, parseNumber, toKilograms, toScale };
export type { NumberStyle, WeightUnit };
