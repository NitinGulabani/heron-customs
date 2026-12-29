import { SummaryItem } from "./type";

const overviewItems: SummaryItem[] = [
  {
    key: "totalCustomers",
    title: "Customers",
    icon: "client",
    accent: "bg-info/15 text-info",
  },
  {
    key: "totalQuotations",
    title: "Quotations",
    icon: "fileText",
    route: "quotation",
    accent: "bg-primary/15 text-primary",
  },
  {
    key: "totalInvoices",
    title: "Invoices",
    icon: "receipt",
    accent: "bg-warning/15 text-warning",
  },
  {
    key: "totalPurchaseOrders",
    title: "Purchase Order Requests",
    icon: "file",
    accent: "bg-danger/15 text-danger",
  },
  {
    key: "totalProducts",
    title: "Products",
    icon: "product",
    accent: "bg-foreground/10 text-foreground",
  },
  {
    key: "totalRevenue",
    title: "Revenue",
    icon: "wallet",
    isAmount: true,
    accent: "bg-success/15 text-success",
  },
  {
    key: "totalAmountDue",
    title: "Amount Due",
    icon: "clock",
    isAmount: true,
    accent: "bg-orange-500/15 text-orange-500",
  },
];

export { overviewItems };
