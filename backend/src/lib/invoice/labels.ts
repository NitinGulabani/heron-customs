import { Cell, Line } from "./pdf-text";

type Label = { pattern: string; confidence: number };
type LabelledField =
  | "exporterName"
  | "invoiceNumber"
  | "invoiceDate"
  | "currency"
  | "totalValue"
  | "grossWeight"
  | "originCountry";

const NO = "(?:no|nr|num|number|ref|reference|#)";

const LABELS: Record<LabelledField, Label[]> = {
  exporterName: [
    { pattern: "(?:name of )?exporter(?:'s)?(?: name)?(?: ?/ ?(?:shipper|seller))?", confidence: 1 },
    { pattern: "(?:shipper|seller)(?: ?/ ?(?:exporter|shipper))?(?: name)?", confidence: 0.93 },
    { pattern: "(?:supplier|consignor|vendor|sold by)(?: name)?", confidence: 0.88 },
  ],
  invoiceNumber: [
    { pattern: `(?:commercial |tax |export )?invoice ?${NO}`, confidence: 1 },
    { pattern: `inv\\.? ?${NO}`, confidence: 1 },
    { pattern: "(?:commercial |tax |export )?invoice", confidence: 0.8 },
  ],
  invoiceDate: [
    { pattern: "(?:invoice|inv\\.?|issue|issued) date", confidence: 1 },
    { pattern: "date of (?:issue|invoice)", confidence: 1 },
    { pattern: "date issued|issued on|issued|dated", confidence: 0.95 },
    { pattern: "date", confidence: 0.97 },
  ],
  currency: [{ pattern: "(?:invoice )?currency(?: code)?", confidence: 1 }],
  totalValue: [
    { pattern: "(?:total|grand) invoice (?:value|amount|total)", confidence: 1 },
    { pattern: "invoice (?:total|value|amount)(?: value| amount)?", confidence: 1 },
    { pattern: "grand total", confidence: 1 },
    { pattern: "total (?:value|amount|price)(?: due| payable)?", confidence: 1 },
    { pattern: "(?:total|amount) (?:due|payable)", confidence: 0.85 },
    { pattern: "total", confidence: 0.75 },
  ],
  grossWeight: [
    { pattern: "(?:total )?gross (?:weight|wt|mass)", confidence: 1 },
    { pattern: "(?:total )?g\\.? ?w\\.?", confidence: 0.9 },
    { pattern: "gross", confidence: 0.75 },
  ],
  originCountry: [
    { pattern: "country of (?:origin|manufacture)(?: of goods)?", confidence: 1 },
    { pattern: "(?:goods )?origin(?: country)?(?: of goods)?", confidence: 1 },
    { pattern: "made in|manufactured in|product of", confidence: 0.9 },
  ],
};

// Known labels that are not extracted, so their values are never mistaken for ours
const OTHER_LABELS = [
  "consignee",
  "buyer(?:'s)?(?: order)?(?: no)?",
  "importer",
  "customer(?: no| name)?",
  "(?:bill|ship|sold|deliver) to",
  "notify(?: party)?",
  "(?:payment |total )?due(?: date)?",
  "(?:delivery|shipping|shipment|ship|order|po|due|expiry|b/l|departure|arrival) date",
  "date of (?:shipment|delivery|export|departure|arrival)",
  "(?:purchase |sales )?order(?: no| number)?",
  "po(?: no| number)?",
  "(?:payment |delivery |shipping )?terms",
  "incoterms?(?: 20\\d\\d)?",
  "port of (?:loading|discharge|entry)",
  "(?:country of )?(?:final )?destination",
  "vessel(?: / voyage)?",
  "(?:total )?net (?:weight|wt|mass)",
  "(?:total )?n\\.?w\\.?",
  "total (?:net|quantity|qty|packages|pieces|units|cartons|pallets|tax|vat)",
  "(?:number of )?packages",
  "(?:vat|gst|tax|eori|iec|registration)(?: id| no| number| reg)*",
  "(?:tel|telephone|phone|fax|e-?mail|website)",
  "address",
  "bank(?: name| details)?",
  "iban|swift(?: code)?|bic",
  "freight|insurance|sub-? ?total",
];

const END = "(?=$|[\\s:.#()/-])";
const SEPARATOR = "[\\s:.#\\-–]*";

const ownPatterns = Object.values(LABELS).flat().map(({ pattern }) => pattern);
const byLength = (a: string, b: string) => b.length - a.length;
const ANY_LABEL = [...OTHER_LABELS, ...ownPatterns].sort(byLength).join("|");

const startsWithLabel = new RegExp(`^(?:${ANY_LABEL})\\.?\\s*(?:[:(]|$)`, "i");
const labelWithColon = new RegExp(`(?:^|\\s)(?:${ANY_LABEL})\\.?\\s*:`, "gi");
const otherLabel = new RegExp(`^(?:${OTHER_LABELS.join("|")})${END}`, "i");

// "Invoice no.: A1 Date: 2026-10-05" becomes two cells
const splitLabels = ({ text, x, right }: Cell): Cell[] => {
  const starts = [...text.matchAll(labelWithColon)]
    .map((match) => match.index + (/^\s/.test(match[0]) ? 1 : 0))
    .filter((index) => index > 0);
  const positions = [0, ...starts, text.length];
  const width = (right - x) / text.length;

  return positions.slice(0, -1).map((start, index) => ({
    text: text.slice(start, positions[index + 1]).trim(),
    x: x + start * width,
    right: x + positions[index + 1] * width,
  }));
};

type Candidate = {
  text: string; // the value, without its label
  label: string; // the full label, which can name a currency or a unit
  rest: string; // the value and everything after it on the same line
  confidence: number;
};

const COMPILED = Object.fromEntries(
  Object.entries(LABELS).map(([field, labels]) => [
    field,
    labels.map(({ pattern, confidence }) => ({
      confidence,
      // "Total value (USD):" keeps the bracket in the label
      regex: new RegExp(`^((?:${pattern})\\.?${END}(?:\\s*\\([^)]*\\))?)${SEPARATOR}(.*)$`, "i"),
    })),
  ]),
) as Record<LabelledField, { confidence: number; regex: RegExp }[]>;

const below = (cell: Cell, next?: Line) => {
  if (!next) return null;
  const nearest = [...next.cells].sort(
    (a, b) => Math.abs(a.x - cell.x) - Math.abs(b.x - cell.x),
  )[0];
  const isAligned = Math.abs(nearest.x - cell.x) <= next.height * 3 ||
    (nearest.x < cell.right && nearest.right > cell.x);
  return isAligned && !startsWithLabel.test(nearest.text) ? nearest.text : null;
};

// Every place where a field is labelled, in reading order
const findLabelled = (field: LabelledField, lines: Line[]): Candidate[] => {
  const candidates: Candidate[] = [];

  lines.forEach((line, lineIndex) => {
    line.cells.forEach((cell, cellIndex) => {
      if (field !== "totalValue" && otherLabel.test(cell.text)) return;
      if (field === "totalValue" && /^total (?:net|gross|quantity|qty|packages|pieces|units|cartons|pallets|tax|vat|weight)/i.test(cell.text)) return;

      for (const { regex, confidence } of COMPILED[field]) {
        const match = regex.exec(cell.text);
        if (!match) continue;

        const [, label, value] = match;
        const following = line.cells.slice(cellIndex + 1);
        const rest = [value, ...following.map(({ text }) => text)].join("  ").trim();

        if (value) {
          candidates.push({ text: value, label, rest, confidence });
        } else if (following[0] && !startsWithLabel.test(following[0].text)) {
          candidates.push({ text: following[0].text, label, rest, confidence });
        } else {
          const text = below(cell, lines[lineIndex + 1]);
          if (text) candidates.push({ text, label, rest: text, confidence: confidence * 0.9 });
        }
        return;
      }
    });
  });

  return candidates;
};

const isLabelLine = (line: Line) => {
  return line.cells.some(({ text }) => startsWithLabel.test(text) || otherLabel.test(text));
};

export { findLabelled, isLabelLine, splitLabels };
export type { Candidate };
