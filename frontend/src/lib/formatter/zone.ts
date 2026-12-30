/** Shows a moment in a chosen timezone, not the browser's. */
const formatInZone = (value?: string | null, timeZone = "UTC"): string => {
  if (!value) return "-";

  const text = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(new Date(value));

  return `${text} (${timeZone})`;
};

/** For dates without a time, which the API sends as midnight UTC. */
const formatDay = (value?: string | null): string => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
};

/** "0901211000" becomes "0901.21.10.00". */
const formatHsCode = (code?: string | null): string => {
  if (!code) return "-";

  return [code.slice(0, 4), ...(code.slice(4).match(/.{1,2}/g) ?? [])].join(".");
};

/** For editing: empty stays empty. */
const toHsCodeText = (code?: string | null): string => (code ? formatHsCode(code) : "");

export { formatInZone, formatDay, formatHsCode, toHsCodeText };
