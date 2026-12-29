const DEFAULT_ADDRESS = {
  addressLine1: "",
  addressLine2: "",
  countryCode: "IN",
  state: "GJ",
  city: "",
  postalCode: "",
};

const DEFAULT_PHONE = {
  code: "+91",
  number: "",
};

const CURRENCY = {
  INR: "Rupees (INR)",
  USD: "US Dollar (USD)",
  EUR: "Euro (EUR)",
  GBP: "British Pound (GBP)",
  AED: "UAE Dirham (AED)",
} as const;

const CURRENCY_SYMBOL = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "د.إ",
} as const;
const DATE_FORMAT = {
  "DD/MM/YYYY": "DD/MM/YYYY",
  "DD-MM-YYYY": "DD-MM-YYYY",
  "MM/DD/YYYY": "MM/DD/YYYY",
  "YYYY-MM-DD": "YYYY-MM-DD",
} as const;

export {
  DEFAULT_ADDRESS,
  DEFAULT_PHONE,
  CURRENCY,
  CURRENCY_SYMBOL,
  DATE_FORMAT,
};
