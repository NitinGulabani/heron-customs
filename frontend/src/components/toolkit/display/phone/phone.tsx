"use client";

import { formatPhone } from "@/lib/formatter";

import { PhoneProps } from "./type";

const Phone = ({ value, className }: PhoneProps) => {
  if (value == null || value === "") {
    return <span className={className}>-</span>;
  }

  return <span className={className}>{formatPhone(String(value))}</span>;
};

export default Phone;
