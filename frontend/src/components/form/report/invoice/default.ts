import { InvoiceReportFilters } from "@/types/report";

const today = new Date();

const defaultInvoiceReport: InvoiceReportFilters = {
  fromDate: new Date(today.getFullYear(), today.getMonth(), 1),
  toDate: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
  amount: {
    operator: "gt",
    price: 0,
  },
  customerId: null,
  status: null,
  page: 1,
  limit: 10,
  search: "",
};

export { defaultInvoiceReport };
