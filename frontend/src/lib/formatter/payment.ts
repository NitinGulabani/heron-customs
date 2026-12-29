const currencySymbol: Record<string, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "AED ",
  "₹": "₹",
  $: "$",
  "€": "€",
  "£": "£",
};

const formatAmount = (amount: number, currency = "INR") => {
  const value = Number(amount) || 0;
  const sign = value < 0 ? "-" : "";
  const [whole, decimal] = Math.abs(value).toFixed(2).split(".");
  const head = whole.length > 3 ? whole.slice(0, -3) : "";
  const tail = whole.slice(-3);
  const grouped = head.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  const formatted = `${sign}${grouped ? `${grouped},${tail}` : tail}.${decimal}`;
  const prefix = currencySymbol[currency] ?? currencySymbol[currency.toUpperCase()] ?? `${currency} `;

  return `${prefix}${formatted}`;
};

export { formatAmount };
