import { QuotationReportFilters } from "@/types/report";

const today = new Date();

const defaultQuotationReport: QuotationReportFilters = {
  fromDate: new Date(today.getFullYear(), today.getMonth(), 1),
  toDate: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
  amount: {
    operator: "gt",
    price: 0,
  },
  customerId: null,
  page: 1,
  limit: 10,
  search: "",
};

export { defaultQuotationReport };
