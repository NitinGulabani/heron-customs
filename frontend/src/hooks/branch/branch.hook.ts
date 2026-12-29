
import { useCallback } from "react";

import {
  formatAmount as formatMoney,
  formatDate as formatDay,
} from "@/lib/formatter";
import { CURRENCY_SYMBOL } from "@/constants";

const useBranch = () => {
  const currency = "INR";
  const currencySymbol = CURRENCY_SYMBOL[currency];
  const dateFormat = "DD-MM-YYYY";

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
    branch: null,
    currency,
    dateFormat,
    formatAmount,
    formatDate,
    currencySymbol,
  };
};

export { useBranch };
