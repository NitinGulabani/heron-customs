"use client";

import { useBranch } from "@/hooks/branch";
import { calculate, toDocumentCalculation } from "@/lib/helper";

import { TaxProps } from "./type";

const Tax = ({ data, format = false, className }: TaxProps) => {
  const { formatAmount } = useBranch();

  const value = calculate("tax", toDocumentCalculation(data));

  const content = format ? formatAmount(value) : value;

  return <span className={className}>{content}</span>;
};

export default Tax;
