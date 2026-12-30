type CsvValue = string | number | null | undefined;

// Tells Excel that the file is UTF-8
const CSV_START = "\uFEFF";

// Spreadsheets run a cell as a formula when it starts with one of these, also
// after spaces and in full width. Invoices and partners decide much of the
// text, so one could be planted.
const FORMULA = /^\s*[=+\-@＝＋－＠]|^[\t\r\n]/;

// The apostrophe makes a spreadsheet show the text instead of running it.
// Every cell is quoted, so that a value can never start a new one.
const toCell = (value: CsvValue) => {
  const text = String(value ?? "");
  const safe = FORMULA.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

const toCsvRow = (values: CsvValue[]) => `${values.map(toCell).join(",")}\r\n`;

export { toCsvRow, CSV_START };
export type { CsvValue };
