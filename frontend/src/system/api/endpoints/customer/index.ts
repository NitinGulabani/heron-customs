import { resource } from "../../helper/endpoint";

const customer = {
  ...resource(),
  invoices: {
    method: "get" as const,
    path: "invoices/:id",
  },
  quotations: {
    method: "get" as const,
    path: "quotations/:id",
  },
  purchaseOrders: {
    method: "get" as const,
    path: "purchase-orders/:id",
  },
};

export { customer };
