import { InvoiceReportFilters } from "@/types/report";

import { defaultInvoiceReport } from "./default";

const toQueryDate = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
};

const copyInvoiceReport = (
  values: InvoiceReportFilters = defaultInvoiceReport,
): InvoiceReportFilters => ({
  ...values,
  fromDate: new Date(values.fromDate),
  toDate: new Date(values.toDate),
  amount: {
    ...values.amount,
  },
});

const toInvoiceReport = (values: InvoiceReportFilters) => ({
  fromDate: toQueryDate(new Date(values.fromDate)),
  toDate: toQueryDate(new Date(values.toDate)),
  amount: {
    operator: values.amount.operator,
    price: Number(values.amount.price ?? 0),
  },
  page: values.page,
  limit: values.limit,
  ...(values.customerId ? { customerId: Number(values.customerId) } : {}),
  ...(values.status ? { status: values.status } : {}),
  ...(values.search?.trim() ? { search: values.search.trim() } : {}),
});

export { toQueryDate, copyInvoiceReport, toInvoiceReport };
