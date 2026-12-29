import { defaultAmount } from "./constant";
import { AmountValue } from "./type";

const toAmountValue = (value: unknown): AmountValue => {
  if (!value || typeof value !== "object") {
    return {
      ...defaultAmount,
    };
  }

  const amount = value as Partial<AmountValue>;

  return {
    operator: amount.operator ?? defaultAmount.operator,
    price: amount.price ?? null,
  };
};

export { toAmountValue };
