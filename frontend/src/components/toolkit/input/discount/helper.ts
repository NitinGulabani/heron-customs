import { FieldError } from "react-hook-form";

import { defaultDiscount } from "./constant";
import { DiscountValue } from "./type";

const getFieldError = (error: unknown): FieldError | undefined => {
  if (!error || typeof error !== "object") {
    return undefined;
  }

  if ("message" in error && typeof error.message === "string") {
    return error as FieldError;
  }

  return undefined;
};

const toDiscountValue = (value: unknown): DiscountValue => {
  if (!value || typeof value !== "object") {
    return {
      ...defaultDiscount,
    };
  }

  const discount = value as Partial<DiscountValue>;

  return {
    type: discount.type ?? null,
    amount: discount.amount ?? null,
  };
};

export { getFieldError, toDiscountValue };
