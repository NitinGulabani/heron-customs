import { create } from "zustand";

import { defaultInvoiceReport } from "@/components/form/report/invoice/default";
import { defaultProfitLossReport } from "@/components/form/report/profit-loss/default";
import { defaultQuotationReport } from "@/components/form/report/quotation/default";

import { ReportStore } from "./type";

const useReport = create<ReportStore>((set) => ({
  quotation: {
    ...defaultQuotationReport,
    fromDate: new Date(defaultQuotationReport.fromDate),
    toDate: new Date(defaultQuotationReport.toDate),
    amount: {
      ...defaultQuotationReport.amount,
    },
  },

  report: null,

  meta: {
    total: 0,
    page: 1,
    limit: defaultQuotationReport.limit,
  },

  setQuotation: (quotation) => {
    set({
      quotation,
    });
  },

  setReport: (report, meta) => {
    set({
      report,
      ...(meta ? { meta } : {}),
    });
  },

  invoice: {
    ...defaultInvoiceReport,
    fromDate: new Date(defaultInvoiceReport.fromDate),
    toDate: new Date(defaultInvoiceReport.toDate),
    amount: {
      ...defaultInvoiceReport.amount,
    },
  },

  invoiceReport: null,

  invoiceMeta: {
    total: 0,
    page: 1,
    limit: defaultInvoiceReport.limit,
  },

  setInvoice: (invoice) => {
    set({
      invoice,
    });
  },

  setInvoiceReport: (invoiceReport, invoiceMeta) => {
    set({
      invoiceReport,
      ...(invoiceMeta ? { invoiceMeta } : {}),
    });
  },

  profitLoss: {
    ...defaultProfitLossReport,
    fromDate: new Date(defaultProfitLossReport.fromDate),
    toDate: new Date(defaultProfitLossReport.toDate),
  },

  profitLossReport: null,

  profitLossMeta: {
    total: 0,
    page: 1,
    limit: defaultProfitLossReport.limit,
  },

  setProfitLoss: (profitLoss) => {
    set({
      profitLoss,
    });
  },

  setProfitLossReport: (profitLossReport, profitLossMeta) => {
    set({
      profitLossReport,
      ...(profitLossMeta ? { profitLossMeta } : {}),
    });
  },
}));

export { useReport };
