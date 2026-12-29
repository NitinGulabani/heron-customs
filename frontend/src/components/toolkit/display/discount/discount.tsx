"use client";

import { calculate, toDocumentCalculation } from "@/lib/helper";
import { useBranch } from "@/hooks/branch";

import { DiscountProps } from "./type";

const Discount = ({ data, format = false, className }: DiscountProps) => {
  const { formatAmount } = useBranch();

  const value = calculate("discount", toDocumentCalculation(data));

  const content = format ? formatAmount(value) : value;

  return <span className={className}>{content}</span>;
};

export default Discount;
