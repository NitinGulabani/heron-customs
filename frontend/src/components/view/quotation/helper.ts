import { DiscountType, Mode } from "@/enums/payment";
import { formatAmount } from "@/lib/formatter";

const formatDiscount = (type?: string | null, value?: number | string | null, currency = "INR") => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (type === DiscountType.FIXED) {
    return formatAmount(Number(value), currency);
  }

  return `${Number(value)}%`;
};

const modeLabel = (mode?: string | null) => {
  if (mode === Mode.PER_ITEM) {
    return "Per item";
  }

  if (mode === Mode.OVERALL) {
    return "Overall";
  }

  return mode;
};

export { formatDiscount, modeLabel };
