"use client";

import { toElapsedTime } from "@/lib/formatter";

import { TimeProps } from "./type";

const Time = ({ value, mode = "elapsed", className }: TimeProps) => {
  if (!value) {
    return <span className={className}>-</span>;
  }

  const content =
    mode === "elapsed"
      ? toElapsedTime(value)
      : new Date(value).toLocaleTimeString();

  return <span className={className}>{content}</span>;
};

export default Time;
