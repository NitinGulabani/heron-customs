import {
  InvoiceReport,
  InvoiceReportFilters,
  InvoiceReportMeta,
  ProfitLossReport,
  ProfitLossReportFilters,
  ProfitLossReportMeta,
  QuotationReport,
  QuotationReportFilters,
  QuotationReportMeta,
} from "@/types/report";

type ReportStore = {
  quotation: QuotationReportFilters;
  report: QuotationReport | null;
  meta: QuotationReportMeta;
  setQuotation: (quotation: QuotationReportFilters) => void;
  setReport: (
    report: QuotationReport | null,
    meta?: QuotationReportMeta,
  ) => void;

  invoice: InvoiceReportFilters;
  invoiceReport: InvoiceReport | null;
  invoiceMeta: InvoiceReportMeta;
  setInvoice: (invoice: InvoiceReportFilters) => void;
  setInvoiceReport: (
    report: InvoiceReport | null,
    meta?: InvoiceReportMeta,
  ) => void;

  profitLoss: ProfitLossReportFilters;
  profitLossReport: ProfitLossReport | null;
  profitLossMeta: ProfitLossReportMeta;
  setProfitLoss: (profitLoss: ProfitLossReportFilters) => void;
  setProfitLossReport: (
    report: ProfitLossReport | null,
    meta?: ProfitLossReportMeta,
  ) => void;
};

export type { ReportStore };
