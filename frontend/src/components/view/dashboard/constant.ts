import { DashboardOverviewTab } from "./type";

const sectionClassName = "bg-white/2";

const overviewOptions: { label: string; value: DashboardOverviewTab }[] = [
  { label: "Invoices", value: "invoices" },
  { label: "Quotations", value: "quotations" },
  { label: "Purchase Orders", value: "purchaseOrders" },
  { label: "Customers", value: "customers" },
  { label: "Products", value: "products" },
];

const trendLabels: Record<DashboardOverviewTab, string> = {
  invoices: "Invoice Amount",
  quotations: "Quotation Amount",
  purchaseOrders: "Purchase Orders",
  customers: "Customers",
  products: "Products",
};

export { sectionClassName, overviewOptions, trendLabels };
