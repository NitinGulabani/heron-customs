type DashboardFilters = {
  fromDate: Date;
  toDate: Date;
};

type DashboardChart = {
  labels: string[];
  data: number[];
};

type DashboardStaffOverview = {
  total: number;
  active: number;
  inactive: number;
};

type DashboardPurchaseOrderActivity = {
  date: string;
  status?: string | null;
};

type DashboardActiveActivity = {
  date: string;
  isActive: boolean;
};

type DashboardSummary = {
  totalInvoices: number;
  totalQuotations: number;
  totalProducts: number;
  totalCustomers: number;
  totalCompanies: number;
  totalRevenue: number | null;
  totalAmountDue: number | null;
  totalPurchaseOrders: number;
  invoiceChart: DashboardChart;
  invoiceDistribution: DashboardChart;
  quotationChart: DashboardChart;
  purchaseOrderActivity: DashboardPurchaseOrderActivity[];
  quotationActivity: boolean[];
  customerActivity: DashboardActiveActivity[];
  productActivity: DashboardActiveActivity[];
  staffOverview: DashboardStaffOverview | null;
};

type DashboardOverviewTab =
  "invoices" | "quotations" | "purchaseOrders" | "customers" | "products";

type DashboardSummaryItemKey = keyof Pick<
  DashboardSummary,
  | "totalInvoices"
  | "totalQuotations"
  | "totalPurchaseOrders"
  | "totalProducts"
  | "totalCustomers"
  | "totalCompanies"
  | "totalRevenue"
  | "totalAmountDue"
>;

type DashboardReminderItem = {
  id: number;
  invoiceId: number;
  invoiceNumber: string;
  customerName: string | null;
  reminderDate: string;
  amount: number;
};

type DashboardFollowUpItem = {
  id: number;
  quotationId: number;
  quotationNumber: string;
  customerName: string | null;
  followUpDate: string;
  amount: number;
};

type DashboardRevenueChart = DashboardChart & {
  fromDate: string;
  toDate: string;
  totalRevenue: number;
};

type DashboardRemainingPaymentItem = {
  id: number;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string | null;
  paymentStatus: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  isOverdue: boolean;
  customer: {
    id: number;
    name: string | null;
    companyName: string | null;
    phone: string | null;
  } | null;
};

type DashboardRemainingPayments = {
  count: number;
  totalRemaining: number;
  totalOverdue: number;
  items: DashboardRemainingPaymentItem[];
};
export type {
  DashboardFilters,
  DashboardChart,
  DashboardSummary,
  DashboardOverviewTab,
  DashboardStaffOverview,
  DashboardPurchaseOrderActivity,
  DashboardActiveActivity,
  DashboardSummaryItemKey,
  DashboardReminderItem,
  DashboardFollowUpItem,
  DashboardRevenueChart,
  DashboardRemainingPaymentItem,
  DashboardRemainingPayments,
};
