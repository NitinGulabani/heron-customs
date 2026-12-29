"use client";

import { calculate, toDocumentCalculation } from "@/lib/helper";

import { useBranch } from "@/hooks/branch";

import { AmountProps } from "./type";

const Amount = ({
  value,
  type = "grandTotal",
  data,
  format = true,
  roundOff = false,
  className,
}: AmountProps) => {
  const { formatAmount } = useBranch();

  let amount = Number(value) || 0;

  if (value == null && data) {
    const params = toDocumentCalculation(data);
    const hasItems = (params.items?.length ?? 0) > 0;

    amount =
      hasItems || type !== "grandTotal"
        ? calculate(type, params)
        : Number(data.totalAmount) || 0;
  }

  if (roundOff && type === "grandTotal") {
    amount = Math.round(amount);
  }

  const content = format ? formatAmount(amount) : amount;

  return <span className={className}>{content}</span>;
};

export default Amount;
