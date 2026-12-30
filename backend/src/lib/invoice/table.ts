import { readCountry } from "./country";
import { fitsColumn, NumberStyle, parseNumber, toKilograms, toScale, WeightUnit } from "./decimal";
import { Cell, Line } from "./pdf-text";
import {
  findUnit,
  HS_GROUPED,
  NUMBER,
  Read,
  readCurrency,
  readHsCode,
  readMoney,
  readWeight,
  SIGN,
  UNIT,
} from "./values";

type GoodsRow = {
  description: Read<string>;
  hsCode?: Read<string>;
  quantity?: Read<string>;
  netWeightKg?: Read<string>;
  value?: string;
  currency?: Read<string>;
  origin?: Read<string>;
};

type ColumnKind =
  | "index"
  | "description"
  | "hsCode"
  | "origin"
  | "quantity"
  | "uom"
  | "grossWeight"
  | "netWeight"
  | "unitPrice"
  | "value";

type Column = { kind: ColumnKind; title: string; x: number; right: number };

const MAX_ROWS = 500;

// The first pattern that matches at a position wins
const COLUMN_TITLES: [ColumnKind, string][] = [
  ["hsCode", "(?:h\\.?s\\.?|hts(?:us)?|tariff|commodity|customs)(?: tariff)?(?: ?(?:code|no|number|item)\\b)?"],
  ["origin", "country of origin|origin|coo"],
  ["grossWeight", "gross ?(?:weight|wt|mass)?|g\\.? ?w\\.?"],
  ["netWeight", "net ?(?:weight|wt|mass)|n\\.? ?w\\.?|weight(?: ?\\(? ?net\\)?)?|net"],
  ["unitPrice", "(?:unit|item) ?(?:price|value|cost)|price ?(?:per|/) ?(?:unit|pc|piece)|price|rate"],
  ["value", "(?:total|line|net|extended|ext\\.?) (?:value|amount|price)|value|amount|total"],
  ["quantity", "qty|quantity|pcs|pieces|units|(?:no|number)\\.? of (?:units|pcs|pieces)"],
  ["index", "(?:item|line|pos|sr|s)\\.? ?(?:no|#)|s/n|no|pos|line|#"],
  ["description", "(?:description|details|particulars)(?: of (?:the )?goods)?|goods|product|article|item"],
  ["uom", "uom|unit"],
];

const HEADER = new RegExp(
  COLUMN_TITLES.map(([kind, pattern]) => `(?<${kind}>${pattern})`).join("|"),
  "gi",
);
const NOT_IN_WORD = /[A-Za-z]/;
const LETTERS = /\p{L}{2,}/u;
const UOM = /^(?:pcs?|pieces?|units?|ea|each|sets?|nos?|pairs?|prs|ctns?|cartons?|boxes|box|rolls?|kgs?|lbs?|m|m2|l)\.?$/i;
const TABLE_END =
  /^(?:sub-? ?totals?|totals?|grand|gross|net (?:weight|wt|amount|total)|carried|page \d|amount|balance|freight|insurance|vat|tax|discount|shipping|packing|notes?\b|remarks?|terms|bank|payment|declaration|we |i hereby|signature|signed|thank|currency|country)/i;

const interval = (cell: Cell, start: number, end: number): Cell => {
  const width = (cell.right - cell.x) / cell.text.length;
  return {
    text: cell.text.slice(start, end).trim(),
    x: cell.x + start * width,
    right: cell.x + end * width,
  };
};

// ---------- Header ----------

const readHeader = (line: Line): Column[] | null => {
  const columns: Column[] = [];

  for (const cell of line.cells) {
    for (const match of cell.text.matchAll(HEADER)) {
      const start = match.index;
      const end = start + match[0].length;
      if (NOT_IN_WORD.test(cell.text[start - 1] ?? "") || NOT_IN_WORD.test(cell.text[end] ?? "")) continue;

      const kind = COLUMN_TITLES.find(([name]) => match.groups?.[name] !== undefined)?.[0];
      const previous = columns.at(-1);
      // "Item description" is one column, and so is "Total value"
      const isJoined = previous && previous.kind === kind && start - 1 <= cell.text.indexOf(previous.title) + previous.title.length;
      if (!kind || isJoined) continue;

      // Keeps what follows, such as "(kg)" or "USD"
      const suffix = /^\.?\s*(?:\([^)]*\)|(?:in )?(?:[A-Z]{3}|kgs?|lbs?)\b)/.exec(cell.text.slice(end))?.[0] ?? "";
      const { x, right } = interval(cell, start, end + suffix.length);
      columns.push({ kind, title: match[0] + suffix, x, right });
    }
  }

  const kinds = new Set(columns.map(({ kind }) => kind));

  // "Item" next to "Description" is a line number
  if (columns.filter(({ kind }) => kind === "description").length > 1) {
    const first = columns.find(({ kind }) => kind === "description");
    if (first && /^item$/i.test(first.title)) first.kind = "index";
  }

  const hasGoods = kinds.has("description") || kinds.has("hsCode");
  const numbers = [...kinds].filter((kind) => !["index", "description", "uom"].includes(kind));
  // A label such as "Total value: USD 5" is not a header
  const hasValues = line.cells.some(({ text }) => /\d{2,}|:/.test(text.replace(/\([^)]*\)/g, "")));

  return hasGoods && kinds.size >= 3 && numbers.length >= 2 && !hasValues ? columns : null;
};

// A second header line that only has units, such as "(kg)" and "(USD)"
const isUnitLine = (line: Line) => {
  return line.cells.every(({ text }) => /^\(?(?:kgs?|lbs?|t|tonnes?|pcs|[A-Z]{3}|code|no\.?)\)?$/i.test(text));
};

const addUnits = (columns: Column[], line: Line) => {
  for (const cell of line.cells) {
    const column = [...columns].sort((a, b) => distance(a, cell) - distance(b, cell))[0];
    column.title += ` ${cell.text}`;
  }
};

// ---------- Rows ----------

const VALUE = `(?:${NUMBER})\\s*(?:${UNIT})\\b|(?:${SIGN}\\s*)?(?:${NUMBER})(?:\\s*(?:pcs|pieces|units|sets|pairs|ea)\\b)?(?:\\s*${SIGN}(?![A-Za-z]))?`;
const HS_INSIDE = new RegExp(`(?<![\\d.,])(?:${HS_GROUPED}|\\d{8}|\\d{10})(?![\\d.,]*\\d)`);
const VALUES = new RegExp(`(?<!\\S)(?:${VALUE})(?!\\S)`, "g");
const TRAILING_VALUES = new RegExp(`^(.*?\\S)\\s+((?:(?:${VALUE})(?:\\s+|$)){2,})$`);

const splitValues = (cell: Cell): Cell[] => {
  const matches = [...cell.text.matchAll(VALUES)];
  const isAllValues = !cell.text.replace(VALUES, "").trim();
  return isAllValues && matches.length > 1
    ? matches.map((match) => interval(cell, match.index, match.index + match[0].length))
    : [cell];
};

// Narrow gaps between columns are lost in PDF text, so cells are also split by content
const splitCell = (cell: Cell): Cell[] => {
  const hs = readHsCode(cell.text) ? null : HS_INSIDE.exec(cell.text);

  if (hs) {
    const end = hs.index + hs[0].length;
    return [
      interval(cell, 0, hs.index),
      interval(cell, hs.index, end),
      ...splitCell(interval(cell, end, cell.text.length)),
    ].filter(({ text }) => text);
  }

  const trailing = TRAILING_VALUES.exec(cell.text);
  if (trailing) {
    const start = cell.text.length - trailing[2].length;
    return [interval(cell, 0, start), ...splitValues(interval(cell, start, cell.text.length))];
  }

  return splitValues(cell);
};

const readQuantity = (text: string, style: NumberStyle): Read<string> | null => {
  const match = /^([\d.,' ]+?)\s*([A-Za-z]+\d?\.?)?$/.exec(text);
  const number = match && parseNumber(match[1], style);
  if (!match || !number || (match[2] && !UOM.test(match[2]))) return null;

  const isWhole = !number.value.includes(".");
  return { value: number.value, confidence: match[2] && isWhole ? 0.97 : isWhole ? 0.95 : 0.6 };
};

// How well a cell suits a column, from 0 to 1, or null when it cannot be there
const suits = (cell: Cell, column: Column, style: NumberStyle): number | null => {
  const { text } = cell;

  switch (column.kind) {
    case "hsCode":
      return readHsCode(text)?.confidence ?? null;
    case "netWeight":
    case "grossWeight":
      if (readWeight(text, style)) return 1;
      if (!parseNumber(text, style)) return null;
      return findUnit(column.title) ? 0.85 : 0.35;
    case "quantity":
      return readQuantity(text, style)?.confidence ?? null;
    case "unitPrice":
    case "value": {
      const money = readMoney(text, style);
      if (!money) return null;
      return money.value.currency || money.value.hasCents ? 0.95 : 0.5;
    }
    case "index":
      return /^\d{1,3}[.)]?$/.test(text) ? 0.9 : null;
    case "origin":
      return readCountry(text)?.confidence ?? null;
    case "uom":
      return UOM.test(text) ? 1 : null;
    case "description":
      return LETTERS.test(text) ? 0.9 : 0.1;
  }
};

const distance = (a: { x: number; right: number }, b: { x: number; right: number }) => {
  return Math.max(0, a.x - b.right, b.x - a.right);
};

type Placed = { cell: Cell; column: Column; score: number };
type Path = { total: number; placed: Placed[] };

// Finds the best way to put the cells in the columns, keeping both in order.
// Empty columns are allowed, so a missing value does not move the others.
const placeCells = (cells: Cell[], columns: Column[], style: NumberStyle): Placed[] => {
  // paths[c] is the best path whose last used column is c - 1
  let paths: (Path | null)[] = [{ total: 0, placed: [] }, ...columns.map(() => null)];

  for (const cell of cells) {
    // A cell that suits nothing is skipped at a cost
    const next: (Path | null)[] = paths.map((path) => path && { ...path, total: path.total - 1 });

    columns.forEach((column, index) => {
      const score = suits(cell, column, style);
      if (score === null) return;

      const offset = Math.min(distance(cell, column) / 300, 0.4);

      paths.forEach((path, last) => {
        const isMore = last === index + 1 && column.kind === "description";
        if (!path || (last > index && !isMore)) return;

        const total = path.total + (isMore ? 0.2 : score) - offset;
        const current = next[index + 1];
        if (!current || total > current.total) {
          next[index + 1] = { total, placed: [...path.placed, { cell, column, score }] };
        }
      });
    });

    paths = next;
  }

  return paths.reduce<Path>(
    (best, path) => (path && path.total > best.total ? path : best),
    { total: -Infinity, placed: [] },
  ).placed;
};

const DEFAULT_COLUMNS: Column[] = (
  ["description", "hsCode", "quantity", "netWeight", "value"] as const
).map((kind) => ({ kind, title: "", x: 0, right: Infinity }));

type RowContext = { columns: Column[]; style: NumberStyle; unit: WeightUnit | null; sure: number };

const readRow = (line: Line, { columns, style, unit, sure }: RowContext): GoodsRow | null => {
  const cells = line.cells.flatMap(splitCell);
  const placed = placeCells(cells, columns, style);
  const find = (kind: ColumnKind) => placed.find(({ column }) => column.kind === kind);
  const scale = <T>(read: Read<T>): Read<T> => ({
    ...read,
    confidence: Math.round(read.confidence * sure * 100) / 100,
  });

  const description = placed
    .filter(({ column }) => column.kind === "description")
    .map(({ cell }) => cell.text)
    .join(" ");
  const row: GoodsRow = {
    description: scale({ value: description.slice(0, 500), confidence: 0.95 }),
  };

  const hsCell = find("hsCode");
  const hsCode = hsCell && readHsCode(hsCell.cell.text);
  if (hsCode) row.hsCode = scale(hsCode);

  const quantityCell = find("quantity");
  const quantity = quantityCell && readQuantity(quantityCell.cell.text, style);
  if (quantity && fitsColumn(quantity.value, 11)) {
    row.quantity = scale({ ...quantity, value: toScale(quantity.value, 3) });
  }

  const weightCell = find("netWeight");
  if (weightCell) {
    const printed = readWeight(weightCell.cell.text, style);
    const number = parseNumber(weightCell.cell.text, style);
    const titleUnit = findUnit(weightCell.column.title);
    const weight = printed ??
      (number && {
        value: { value: number.value, unit: titleUnit ?? unit ?? "kg" },
        // Without a unit anywhere, kilograms are only a guess
        confidence: titleUnit ? (number.ambiguous ? 0.65 : 0.93) : unit ? 0.55 : 0.4,
      });

    if (weight) {
      const kilograms = toKilograms(weight.value.value, weight.value.unit);
      if (fitsColumn(kilograms, 11)) {
        row.netWeightKg = scale({ value: kilograms, confidence: weight.confidence });
      }
    }
  }

  const valueCell = find("value");
  const money = valueCell && readMoney(valueCell.cell.text, style);
  if (money) {
    row.value = money.value.value;
    const inTitle = readCurrency(valueCell.column.title);
    const currency = money.value.currency ?? (inTitle && { ...inTitle, confidence: 0.9 });
    if (currency) row.currency = currency;
  }

  const originCell = find("origin");
  const origin = originCell && readCountry(originCell.cell.text);
  if (origin) row.origin = origin;

  const numbers = [row.quantity, row.netWeightKg, row.value].filter(Boolean).length;
  const isGoods = description ? row.hsCode || numbers >= 2 : row.hsCode && numbers >= 1;
  return isGoods ? row : null;
};

type Table = { rows: GoodsRow[]; used: Set<Line> };

const readTable = (lines: Line[], style: NumberStyle, unit: WeightUnit | null): Table => {
  const used = new Set<Line>();
  const rows: GoodsRow[] = [];
  let context: RowContext | null = null;
  let previous: Line | null = null; // the last line that belongs to the table

  for (const line of lines) {
    if (rows.length >= MAX_ROWS) break;

    const columns = readHeader(line);
    if (columns) {
      context = { columns, style, unit, sure: 1 };
      previous = line;
      used.add(line);
      continue;
    }

    if (!context || !previous) continue;

    const text = line.cells.map((cell) => cell.text).join(" ");
    const isNext = previous.page === line.page && previous.y - line.y <= line.height * 2.6;

    if (isNext && !rows.length && isUnitLine(line)) {
      addUnits(context.columns, line);
      previous = line;
      used.add(line);
      continue;
    }

    if (TABLE_END.test(text) && !HS_INSIDE.test(text)) {
      context = null;
      continue;
    }

    const row = readRow(line, context);
    if (row) {
      rows.push(row);
      previous = line;
      used.add(line);
      continue;
    }

    // A long description continues on the next line, under its column
    const title = context.columns.find(({ kind }) => kind === "description");
    const last = rows.at(-1);
    const [cell] = line.cells;
    const isUnderTitle = title && cell.x >= title.x - 5 && distance(cell, title) < 60;
    if (last && isNext && used.has(previous) && line.cells.length === 1 && isUnderTitle && !/:/.test(text)) {
      last.description.value = `${last.description.value} ${cell.text}`.trim().slice(0, 500);
      last.description.confidence = Math.min(last.description.confidence, 0.8);
      previous = line;
      used.add(line);
    }
  }

  if (rows.length) return { rows, used };

  // No column titles: only trust lines that have a tariff code
  const fallback = { columns: DEFAULT_COLUMNS, style, unit, sure: 0.65 };
  for (const line of lines) {
    const text = line.cells.map((cell) => cell.text).join(" ");
    const row = HS_INSIDE.test(text) && !/:/.test(text) ? readRow(line, fallback) : null;
    if (row?.hsCode && rows.length < MAX_ROWS) {
      rows.push(row);
      used.add(line);
    }
  }

  return { rows, used };
};

export { readTable };
export type { GoodsRow };
