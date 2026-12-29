import parsePhoneNumberFromString from "libphonenumber-js";

import { Phone } from "./type";

const formatPhone = (phone?: Phone | string): string | null => {
  if (!phone) return "-";

  let value: string;

  if (typeof phone === "string") {
    value = phone.trim();
  } else {
    if (!phone.number || !phone.code) return null;

    value = `${phone.code}${phone.number}`;
  }

  const parsed = parsePhoneNumberFromString(value);

  if (!parsed) return "-";

  return parsed.formatInternational();
};

const parsePhone = (phone?: string | null, number?: string | null): Phone => {
  if (number !== undefined) {
    return {
      code: phone?.trim() ?? "",
      number: number?.trim() ?? "",
    };
  }

  if (!phone?.trim()) {
    return {
      code: "",
      number: "",
    };
  }

  const value = phone.trim();

  const parsed = parsePhoneNumberFromString(value.startsWith("+") ? value : `+91${value}`);

  if (!parsed) {
    return {
      code: "+91",
      number: value.replace(/\D/g, ""),
    };
  }

  return {
    code: `+${parsed.countryCallingCode}`,
    number: parsed.nationalNumber,
  };
};

export { formatPhone, parsePhone };
