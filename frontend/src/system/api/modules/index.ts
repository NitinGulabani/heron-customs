import { endpoint } from "@/system/imports";
import { ModuleConfigType } from "./type";

const modules: ModuleConfigType = {
  /*
  |--------------------------------------------------------------------------
  | User Management
  |--------------------------------------------------------------------------
  */

  auth: {
    prefix: "auth",
    endpoints: endpoint("auth"),
  },
  adminAuth: {
    prefix: "admin/auth",
    endpoints: endpoint("adminAuth"),
  },
  dashboard: {
    prefix: "dashboard",
    endpoints: endpoint("dashboard"),
    authenticate: true,
  },
  user: {
    prefix: "users",
    endpoints: endpoint("user"),
    authenticate: true,
  },

  staff: {
    prefix: "staff",
    endpoints: endpoint("staff"),
    authenticate: true,
  },

  /*
  |--------------------------------------------------------------------------
  | Plan & Subscription
  |--------------------------------------------------------------------------
  */

  plan: {
    prefix: "plans",
    endpoints: endpoint("plan"),
    authenticate: true,
  },

  subscription: {
    prefix: "subscriptions",
    endpoints: endpoint("subscription"),
    authenticate: true,
  },

  /*
  |--------------------------------------------------------------------------
  | Role Permission
  |--------------------------------------------------------------------------
  */

  module: {
    prefix: "modules",
    endpoints: endpoint("module"),
    authenticate: true,
  },

  permission: {
    prefix: "permissions",
    endpoints: endpoint("permission"),
    authenticate: true,
  },

  role: {
    prefix: "roles",
    endpoints: endpoint("role"),
    authenticate: true,
  },

  jobRole: {
    prefix: "job-roles",
    endpoints: endpoint("jobRole"),
    authenticate: true,
  },
  /*
  |--------------------------------------------------------------------------
  | Company Management
  |--------------------------------------------------------------------------
  */

  company: {
    prefix: "companies",
    endpoints: endpoint("company"),
    authenticate: true,
  },

  branch: {
    prefix: "branches",
    endpoints: endpoint("branch"),
    authenticate: true,
  },

  /*
  |--------------------------------------------------------------------------
  | Inventory Management
  |--------------------------------------------------------------------------
  */

  inventory: {
    prefix: "inventories",
    endpoints: endpoint("inventory"),
    authenticate: true,
  },
  /*
  |--------------------------------------------------------------------------
  | Settings
  |--------------------------------------------------------------------------
  */

  setting: {
    prefix: "settings",
    endpoints: endpoint("setting"),
    authenticate: true,
  },

  userSetting: {
    prefix: "user-settings",
    endpoints: endpoint("userSetting"),
    authenticate: true,
  },

  /*
  |--------------------------------------------------------------------------
  | Upload & Media
  |--------------------------------------------------------------------------
  */

  upload: {
    prefix: "uploads",
    endpoints: endpoint("upload"),
    authenticate: true,
  },

  /*
  |--------------------------------------------------------------------------
  | Product & Expense Management
  |--------------------------------------------------------------------------
  */

  customer: {
    prefix: "customers",
    endpoints: endpoint("customer"),
    authenticate: true,
  },

  item: {
    prefix: "items",
    endpoints: endpoint("item"),
    authenticate: true,
  },

  unit: {
    prefix: "units",
    endpoints: endpoint("unit"),
    authenticate: true,
  },

  expense: {
    prefix: "expenses",
    endpoints: endpoint("expense"),
    authenticate: true,
  },

  inquiry: {
    prefix: "inquiries",
    endpoints: endpoint("inquiry"),
    authenticate: true,
  },

  /*
  |--------------------------------------------------------------------------
  | Sales & Purchase Management
  |--------------------------------------------------------------------------
  */

  invoice: {
    prefix: "invoices",
    endpoints: endpoint("invoice"),
    authenticate: true,
  },

  quotation: {
    prefix: "quotations",
    endpoints: endpoint("quotation"),
    authenticate: true,
  },

  purchaseOrderRequest: {
    prefix: "purchase-order-requests",
    endpoints: endpoint("purchaseOrderRequest"),
    authenticate: true,
  },

  report: {
    prefix: "reports",
    endpoints: endpoint("report"),
    authenticate: true,
  },

  /*
  |--------------------------------------------------------------------------
  | Public webhooks / payment callbacks
  |--------------------------------------------------------------------------
  */

  webhook: {
    prefix: "webhook",
    endpoints: endpoint("webhook"),
  },
};

export { modules };
