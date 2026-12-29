"use client";

import { useBranch } from "@/hooks/branch";

import { DateTimeProps } from "./type";

const DateTime = ({ value, className }: DateTimeProps) => {
  const { formatDate } = useBranch();

  if (!value) {
    return <span className={className}>-</span>;
  }

  return <span className={className}>{formatDate(value)}</span>;
};

export default DateTime;
