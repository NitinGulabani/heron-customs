import type { PaymentStatus } from "@/enums/payment";

type Operator = "equal" | "gt" | "gte" | "lt" | "lte";

type QuotationReportFilters = {
  fromDate: Date;
  toDate: Date;
  amount: {
    operator: Operator;
    price: number | string | null;
  };
  customerId: number | null;
  page: number;
  limit: number;
  search: string;
};

type QuotationReportRow = {
  id: number | string;
  quotationNumber: string;
  quotationDate: string;
  totalAmount: number;
  updatedAt: string;
  customer: {
    id: number;
    name: string;
    phone: string | null;
  } | null;
};

type QuotationReportSummary = {
  totalQuotations: number;
  totalAmount: number;
  totalTaxAmount: number;
  totalConvertedQuotations: number;
};

type QuotationReportChart = {
  labels: string[];
  data: number[];
};

type QuotationReport = {
  summary: QuotationReportSummary;
  chartData: QuotationReportChart;
  quotations: QuotationReportRow[];
};

type QuotationReportMeta = {
  total: number;
  page: number;
  limit: number;
};

type InvoicePaymentStatus = `${PaymentStatus}`;

type InvoiceReportFilters = {
  fromDate: Date;
  toDate: Date;
  amount: {
    operator: Operator;
    price: number | string | null;
  };
  customerId: number | null;
  status: InvoicePaymentStatus | null;
  page: number;
  limit: number;
  search: string;
};

type InvoiceReportRow = {
  id: number | string;
  invoiceNumber: string;
  invoiceDate: string;
  paymentStatus: string;
  totalAmount: number;
  updatedAt: string;
  customer: {
    id: number;
    name: string;
    phone: string | null;
  } | null;
};

type InvoiceReportSummary = {
  totalInvoice: number;
  totalAmount: number;
  totalPayment: number;
  totalPending: number;
};

type InvoiceReportChart = {
  labels: string[];
  data: number[];
};

type InvoiceReport = {
  summary: InvoiceReportSummary;
  chartData: InvoiceReportChart;
  paymentStatusChart: InvoiceReportChart;
  invoices: InvoiceReportRow[];
};

type InvoiceReportMeta = {
  total: number;
  page: number;
  limit: number;
};

type ProfitLossReportFilters = {
  fromDate: Date;
  toDate: Date;
  page: number;
  limit: number;
};

type ProfitLossReportRow = {
  id: string;
  date: string;
  income: number;
  expense: number;
  total: number;
};

type ProfitLossReportSummary = {
  totalIncome: number;
  totalExpense: number;
  profit: number;
};

type ProfitLossReportChart = {
  labels: string[];
  data: number[];
};

type ProfitLossReport = {
  summary: ProfitLossReportSummary;
  chartData: ProfitLossReportChart;
  rows: ProfitLossReportRow[];
};

type ProfitLossReportMeta = {
  total: number;
  page: number;
  limit: number;
};

export type {
  Operator,
  QuotationReportFilters,
  QuotationReportRow,
  QuotationReportSummary,
  QuotationReportChart,
  QuotationReport,
  QuotationReportMeta,
  InvoicePaymentStatus,
  InvoiceReportFilters,
  InvoiceReportRow,
  InvoiceReportSummary,
  InvoiceReportChart,
  InvoiceReport,
  InvoiceReportMeta,
  ProfitLossReportFilters,
  ProfitLossReportRow,
  ProfitLossReportSummary,
  ProfitLossReportChart,
  ProfitLossReport,
  ProfitLossReportMeta,
};
