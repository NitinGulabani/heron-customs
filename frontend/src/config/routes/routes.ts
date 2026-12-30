import { UserRole } from "@/enums/user";

import {
  branchBase,
  companyBase,
  notificationBase,
  userBase,
  usersBase,
} from "./_base";

import { staticRoutes } from "./_static";
import { buildRoute, dynamic, resource } from "./helper";

export const route = (role = "" as UserRole) => {
  const build = (path: string, params = {}) =>
    buildRoute(path, {
      role,
      ...params,
    });

  const userRoute = (path = "") => build(`${userBase}/${path}`);

  const scoped = {
    dashboard: userRoute("/"),
    user: build(userBase),
    plans: userRoute("plans"),
    notification: userRoute(notificationBase),
    company: userRoute("companies"),
    branch: userRoute("branches"),
    item: userRoute("items"),
    quotation: userRoute("quotations"),
    invoice: userRoute("invoices"),
    purchaseOrderRequest: userRoute("purchase-order-requests"),
  };

  const { publicPage, auth } = staticRoutes;
  const quotationRoutes = resource(scoped.quotation, "id");
  const invoiceRoutes = resource(scoped.invoice, "id");
  const purchaseOrderRequestRoutes = resource(
    scoped.purchaseOrderRequest,
    "id",
  );

  return {
    ...publicPage,
    auth,

    user: scoped.user,
    dashboard: scoped.dashboard,

    company: resource(scoped.company, "id"),
    branch: resource(scoped.branch, "id"),
    item: resource(scoped.item, "id"),
    plans: resource(scoped.plans, "id"),
    subscriptions: resource(userRoute("subscriptions"), "id"),
    mySubscription: resource(userRoute("my-subscription"), "id"),
    upgrade: "/upgrade",
    members: userRoute("users"),
    users: userRoute("users"),
    sessions: userRoute("sessions"),
    declaration: resource(userRoute("declarations"), "id"),
    importers: userRoute("importers"),
    ports: userRoute("ports"),
    exchangeRates: userRoute("exchange-rates"),
    approvalRules: userRoute("approval-rules"),
    apiKeys: userRoute("api-keys"),
    webhooks: userRoute("webhooks"),
    reports: userRoute("reports"),
    audit: userRoute("audit"),
    staff: userRoute("staff"),
    modules: userRoute("modules"),
    permissions: userRoute("permissions"),
    roles: userRoute("roles"),
    jobRoles: userRoute("job-roles"),
    assign: userRoute("assign"),
    customer: resource(userRoute("customers"), "id"),
    expense: userRoute("expenses"),
    inquiries: userRoute("inquiries"),
    quotation: {
      ...quotationRoutes,
      update: quotationRoutes.edit,
      copy: dynamic(
        (value: string | number) => `${scoped.quotation}/copy/${value}`,
        ["id"],
      ),
    },
    invoice: {
      ...invoiceRoutes,
      update: invoiceRoutes.edit,
      copy: dynamic(
        (value: string | number) => `${scoped.invoice}/copy/${value}`,
        ["id"],
      ),
    },
    purchaseOrderRequest: {
      ...purchaseOrderRequestRoutes,
      update: purchaseOrderRequestRoutes.edit,
      copy: dynamic(
        (value: string | number) =>
          `${scoped.purchaseOrderRequest}/copy/${value}`,
        ["id"],
      ),
    },
    reportQuotation: userRoute("reports/quotations"),
    reportInvoice: userRoute("reports/invoices"),
    reportProfitLoss: userRoute("reports/profit-loss"),
    settings: userRoute("settings"),
    units: userRoute("units"),
    inventory: userRoute("inventory"),

    notification: {
      all: scoped.notification,
    },

    myAccount: userRoute("my-account"),
  };
};
