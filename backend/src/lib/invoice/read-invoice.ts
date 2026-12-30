import type { GoodsCategory } from "@/generated/prisma/enums";
import { suggestCategory } from "./category";
import { readCountry } from "./country";
import { add, compare, detectNumberStyle, fitsColumn, NumberStyle, toKilograms, toScale } from "./decimal";
import { UnreadableInvoice } from "./error";
import { Candidate, findLabelled, isLabelLine, splitLabels } from "./labels";
import { extractLines, Line } from "./pdf-text";
import { GoodsRow, readTable } from "./table";
import { findUnit, Read, readCurrency, readDate, readMoney, readWeight } from "./values";

type InvoiceValues = {
  exporterName: string;
  invoiceNumber: string;
  invoiceDate: string; // "2026-11-22"
  currency: string;
  totalValue: string; // two decimals
  grossWeightKg: string; // three decimals
  grossWeightUnit: string; // as printed: kg, lb or t
  originCountry: string; // two letters
  category: GoodsCategory;
};

type InvoiceLine = {
  description: string;
  hsCode: string | null;
  quantity: string | null;
  netWeightKg: string | null;
  confidence: Record<string, number>;
};

type Invoice = {
  values: Partial<InvoiceValues>; // what was not found is left out
  confidence: Partial<Record<keyof InvoiceValues, number>>;
  lines: InvoiceLine[];
};

const COMPANY =
  /\b(?:ltd|limited|inc|incorporated|llc|llp|corp|corporation|company|co|gmbh|ag|kg|s\.?p\.?a|s\.?r\.?l|s\.?a\.?s?|sarl|b\.?v|n\.?v|k\.?k|plc|pte|pvt|pty|oyj?|a\.?b|a\/?s|aps|sp\. z o\.? ?o|kft|s\.?l|ltda|bhd|industries|exports?|trading|group)\b\.?(?:\s*$|[\s,(])/i;
const TITLE = /^(?:(?:commercial|tax|export|proforma|pro forma)\s+)?invoice$|^page \d|^original$|^copy$/i;

const round = (confidence: number) => Math.round(Math.min(1, Math.max(0, confidence)) * 100) / 100;

type Found<T> = Read<T> & { text: string };

// The surest value wins. Different values under equally good labels lower the confidence.
const choose = <T>(
  candidates: Candidate[],
  read: (candidate: Candidate) => Read<T> | null,
  toKey: (value: T) => string = String,
): Read<T> | null => {
  const found: Found<T>[] = candidates.flatMap((candidate) => {
    const result = read(candidate);
    if (!result) return [];
    return [{ value: result.value, confidence: result.confidence * candidate.confidence, text: toKey(result.value) }];
  });

  const best = found.reduce<Found<T> | null>(
    (current, item) => (!current || item.confidence > current.confidence ? item : current),
    null,
  );
  if (!best) return null;

  const isDisputed = found.some(
    ({ text, confidence }) => text !== best.text && confidence >= best.confidence - 0.05,
  );
  return { value: best.value, confidence: best.confidence - (isDisputed ? 0.35 : 0) };
};

// ---------- Fields ----------

const readExporter = (lines: Line[]): Read<string> | null => {
  const labelled = choose(findLabelled("exporterName", lines), ({ text }) => {
    const value = text.replace(/^[\s,;]+|[\s,;]+$/g, "");
    if (!/\p{L}{2}/u.test(value)) return null;
    return { value: value.slice(0, 255), confidence: 0.97 };
  });
  if (labelled) return labelled;

  // A letterhead: the text above the first label
  const firstLabel = lines.findIndex(isLabelLine);
  const letterhead = lines
    .slice(0, firstLabel < 0 ? 5 : firstLabel)
    .map((line) => line.cells.map(({ text }) => text).filter((text) => !TITLE.test(text))[0])
    .filter((text): text is string => Boolean(text) && /\p{L}{2}/u.test(text));

  const company = letterhead.find((text) => COMPANY.test(text));
  if (company) return { value: company.slice(0, 255), confidence: 0.75 };
  return letterhead[0] ? { value: letterhead[0].slice(0, 255), confidence: 0.4 } : null;
};

const readInvoiceNumber = (lines: Line[]) => {
  return choose(findLabelled("invoiceNumber", lines), ({ text }) => {
    const value = text.replace(/^[\s:#]+|[\s,;.]+$/g, "");
    if (!/\d/.test(value) || readDate(value)) return null;
    // A second word is more often something else on the line
    const [first] = value.split(" ");
    const isOneWord = first === value;
    const chosen = /\d/.test(first) ? first : value;
    if (chosen.length > 100) return null;
    return { value: chosen, confidence: isOneWord ? 0.97 : 0.7 };
  });
};

type Total = { value: string; currency: Read<string> | null };

const readTotal = (lines: Line[], style: NumberStyle) => {
  const read = ({ rest, label }: Candidate): Read<Total> | null => {
    const parts = rest.split("  ").flatMap((part) => {
      // "560 2,360.0 kg 30,000.00": weights and counts come before the value
      return part.split(/(?<=\d\s?(?:kgs?|lbs?|t|pcs)\b)\s+/i);
    });
    const amounts = parts.flatMap((part) => {
      const money = readMoney(part, style);
      return money ? [money] : [];
    });
    const amount = amounts.filter(({ value }) => value.currency || value.hasCents).at(-1) ?? amounts.at(-1);
    if (!amount || !fitsColumn(amount.value.value, 16)) return null;

    return {
      value: {
        value: toScale(amount.value.value, 2),
        currency: amount.value.currency ?? readCurrency(label.toUpperCase().replace(/\b(?:TOTAL|INVOICE|VALUE|AMOUNT|DUE)\b/g, "")),
      },
      confidence: amounts.length > 1 ? amount.confidence - 0.1 : amount.confidence,
    };
  };

  return choose(findLabelled("totalValue", lines), read, ({ value }) => value);
};

const readGross = (lines: Line[], style: NumberStyle) => {
  return choose(
    findLabelled("grossWeight", lines),
    ({ rest, label }) => {
      const printed = readWeight(rest, style, true);
      if (printed) return printed;

      const unit = findUnit(label);
      const money = readMoney(rest.split("  ")[0], style);
      if (!money || money.value.currency) return null;
      // Without a unit, kilograms are only a guess
      return {
        value: { value: money.value.value, unit: unit ?? ("kg" as const) },
        confidence: unit ? 0.93 : 0.4,
      };
    },
    ({ value, unit }) => toKilograms(value, unit),
  );
};

const isDollar = (currency: Read<string>) => currency.value === "USD" && currency.confidence < 0.7;

const chooseCurrency = (
  lines: Line[],
  total: Read<Total> | null,
  rows: GoodsRow[],
  origin: Read<string> | null,
): Read<string> | null => {
  const labelled = choose(findLabelled("currency", lines), ({ text }) => readCurrency(text));
  const sentence = lines
    .map((line) => line.cells.map(({ text }) => text).join(" "))
    .flatMap((text) => /\b(?:amounts?|prices?|values?)\b.*\bin\s+(.+)$/i.exec(text)?.[1] ?? [])
    .map(readCurrency)
    .find((currency) => currency !== null);
  const printed = total?.value.currency ?? rows.find(({ currency }) => currency)?.currency ?? null;

  const stated = labelled ?? (sentence ? { ...sentence, confidence: sentence.confidence * 0.95 } : null);
  if (stated) {
    // "$" agrees with every dollar
    const agrees = !printed || printed.value === stated.value ||
      (isDollar(printed) && stated.value.endsWith("D")) ||
      (printed.value === "JPY" && stated.value === "CNY");
    return agrees ? stated : { ...stated, confidence: 0.5 };
  }

  if (printed?.value === "JPY" && origin?.value === "CN" && printed.confidence < 0.7) {
    return { value: "CNY", confidence: 0.6 };
  }
  return printed;
};

const readOrigin = (lines: Line[], rows: GoodsRow[]): Read<string> | null => {
  const labelled = choose(findLabelled("originCountry", lines), ({ text }) => readCountry(text));
  if (labelled) return labelled;

  const printed = new Set(rows.flatMap(({ origin }) => origin?.value ?? []));
  const [first] = printed;
  // Different countries per line have no single answer
  return printed.size === 1 ? { value: first, confidence: 0.85 } : null;
};

// ---------- Checks between values ----------

const checkTotal = (total: Read<Total>, rows: GoodsRow[]) => {
  const values = rows.flatMap(({ value }) => value ?? []);
  if (!rows.length || values.length !== rows.length) return total.confidence;

  const isEqual = compare(add(values, 2), total.value.value) === 0;
  // Freight or a discount can explain a difference, so this is only a hint
  return isEqual ? Math.max(total.confidence, 0.9) + 0.02 : total.confidence - 0.2;
};

const checkGross = (kilograms: string, confidence: number, rows: GoodsRow[]) => {
  const weights = rows.flatMap(({ netWeightKg }) => netWeightKg?.value ?? []);
  const isTooLight = weights.length > 0 && compare(add(weights, 3), kilograms) > 0;
  return isTooLight ? Math.min(confidence, 0.4) : confidence;
};

const toInvoiceLine = (row: GoodsRow): InvoiceLine => {
  const { description, hsCode, quantity, netWeightKg } = row;
  const confidence: Record<string, number> = {};
  if (description.value) confidence.description = round(description.confidence);
  if (hsCode) confidence.hsCode = round(hsCode.confidence);
  if (quantity) confidence.quantity = round(quantity.confidence);
  if (netWeightKg) confidence.netWeightKg = round(netWeightKg.confidence);

  return {
    description: description.value,
    hsCode: hsCode?.value ?? null,
    quantity: quantity?.value ?? null,
    netWeightKg: netWeightKg?.value ?? null,
    confidence,
  };
};

const parseLines = (pages: Line[]): Invoice => {
  const allText = pages.flatMap(({ cells }) => cells.map(({ text }) => text)).join("\n");
  const style = detectNumberStyle(allText);

  // The goods rows are left out of the search for labels
  const beforeTable = pages.map((line) => ({ ...line, cells: line.cells.flatMap(splitLabels) }));
  const printedUnit = readGross(beforeTable, style)?.value.unit ?? null;
  const { rows, used } = readTable(pages, style, printedUnit);
  const lines = beforeTable.filter((_, index) => !used.has(pages[index]));

  const invoice: Invoice = { values: {}, confidence: {}, lines: rows.map(toInvoiceLine) };
  const save = <Key extends keyof InvoiceValues>(key: Key, read: Read<InvoiceValues[Key]> | null) => {
    if (!read) return;
    invoice.values[key] = read.value;
    invoice.confidence[key] = round(read.confidence);
  };

  const total = readTotal(lines, style);
  const gross = readGross(lines, style);
  const origin = readOrigin(lines, rows);

  save("exporterName", readExporter(lines));
  save("invoiceNumber", readInvoiceNumber(lines));
  save("invoiceDate", choose(findLabelled("invoiceDate", lines), ({ text }) => readDate(text)));
  save("originCountry", origin);
  save("currency", chooseCurrency(lines, total, rows, origin));
  if (total) save("totalValue", { value: total.value.value, confidence: checkTotal(total, rows) });

  if (gross) {
    const { value, unit } = gross.value;
    const kilograms = toKilograms(value, unit);
    if (fitsColumn(kilograms, 11)) {
      const confidence = checkGross(kilograms, gross.confidence, rows);
      save("grossWeightKg", { value: kilograms, confidence });
      save("grossWeightUnit", { value: unit, confidence });
    }
  }

  save("category", suggestCategory(rows));

  // A letterhead alone is a guess about any PDF, not an invoice
  const found = Object.keys(invoice.values).filter((key) => key !== "exporterName");
  if (!found.length && !invoice.lines.length) {
    throw new UnreadableInvoice("No invoice values were found in the PDF");
  }

  return invoice;
};

const readInvoice = async (file: Buffer) => parseLines(await extractLines(file));

export { readInvoice };
export type { Invoice, InvoiceLine, InvoiceValues };
