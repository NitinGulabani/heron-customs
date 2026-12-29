"use client";

import { useCallback } from "react";

import {
  formatAmount as formatMoney,
  formatDate as formatDay,
} from "@/lib/formatter";
import { useApi } from "@/hooks/api";
import { useUser } from "@/stores/user";
import { BranchType } from "@/types/branch";
import { CURRENCY, CURRENCY_SYMBOL } from "@/constants";

const useBranch = () => {
  const branchId = useUser((state) => state.user?.branchId);

  const { data } = useApi({
    endpoint: "branch.detail",
    params: {
      id: String(branchId || ""),
    },
    enabled: Boolean(branchId),
  });

  const branch = (data ?? null) as BranchType | null;
  const currency = branch?.currency || "INR";
  const currencySymbol = CURRENCY_SYMBOL[currency];
  const dateFormat = branch?.dateFormat || "DD-MM-YYYY";

  const formatAmount = useCallback(
    (amount: number | string | null | undefined) =>
      formatMoney(Number(amount) || 0, currency),
    [currency],
  );

  const formatDate = useCallback(
    (date: string | Date | null | undefined) =>
      date ? formatDay(date, dateFormat) : "-",
    [dateFormat],
  );

  return {
    branch,
    currency,
    dateFormat,
    formatAmount,
    formatDate,
    currencySymbol,
  };
};

export { useBranch };
