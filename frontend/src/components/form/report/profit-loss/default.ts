import { ProfitLossReportFilters } from "@/types/report";

const today = new Date();

const defaultProfitLossReport: ProfitLossReportFilters = {
  fromDate: new Date(today.getFullYear(), today.getMonth(), 1),
  toDate: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
  page: 1,
  limit: 10,
};

export { defaultProfitLossReport };
