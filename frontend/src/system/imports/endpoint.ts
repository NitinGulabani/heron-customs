// system/helper/loader.ts

const endpoints = {
  /*
  |--------------------------------------------------------------------------
  | User Management
  |--------------------------------------------------------------------------
  */

  auth: () => import("@/system/api/endpoints/user-management/auth"),

  adminAuth: () => import("@/system/api/endpoints/user-management/admin-auth"),

  user: () => import("@/system/api/endpoints/user-management/user"),

  staff: () => import("@/system/api/endpoints/user-management/staff"),

  /*
  |--------------------------------------------------------------------------
  | Dashboard
  |--------------------------------------------------------------------------
  */

  dashboard: () => import("@/system/api/endpoints/dashboard"),

  /*
  |--------------------------------------------------------------------------
  | Plan Subscription
  |--------------------------------------------------------------------------
  */

  plan: () => import("@/system/api/endpoints/plan-subscription/plan"),

  subscription: () =>
    import("@/system/api/endpoints/plan-subscription/subscription"),

  /*
  |--------------------------------------------------------------------------
  | Role Permission
  |--------------------------------------------------------------------------
  */

  module: () => import("@/system/api/endpoints/role-permission/module"),

  permission: () => import("@/system/api/endpoints/role-permission/permission"),

  role: () => import("@/system/api/endpoints/role-permission/role"),

  jobRole: () => import("@/system/api/endpoints/role-permission/job-role"),

  /*
  |--------------------------------------------------------------------------
  | Core
  |--------------------------------------------------------------------------
  */

  notification: () => import("@/system/api/endpoints/core/notification"),

  upload: () => import("@/system/api/endpoints/core/upload"),

  /*
  |--------------------------------------------------------------------------
  | Company Management
  |--------------------------------------------------------------------------
  */

  company: () => import("@/system/api/endpoints/business/company"),

  branch: () => import("@/system/api/endpoints/business/branch"),

  /*
  |--------------------------------------------------------------------------
  | Settings
  |--------------------------------------------------------------------------
  */

  setting: () => import("@/system/api/endpoints/core/setting"),

  userSetting: () => import("@/system/api/endpoints/core/setting"),

  /*
  |--------------------------------------------------------------------------
  | Masters
  |--------------------------------------------------------------------------
  */

  item: () => import("@/system/api/endpoints/master/item"),
  unit: () => import("@/system/api/endpoints/master/unit"),
  /*
  |--------------------------------------------------------------------------
  | Inventory Management
  |--------------------------------------------------------------------------
  */

  inventory: () => import("@/system/api/endpoints/inventory"),
  /*
  |--------------------------------------------------------------------------
  | Customer
  |--------------------------------------------------------------------------
  */

  customer: () => import("@/system/api/endpoints/customer"),

  /*
  |--------------------------------------------------------------------------
  | Expense
  |--------------------------------------------------------------------------
  */

  expense: () => import("@/system/api/endpoints/expense"),

  /*
  |--------------------------------------------------------------------------
  | Inquiry
  |--------------------------------------------------------------------------
  */

  inquiry: () => import("@/system/api/endpoints/inquiry"),

  /*
  |--------------------------------------------------------------------------
  | Quotations
  |--------------------------------------------------------------------------
  */

  quotation: () => import("@/system/api/endpoints/billing/quotation"),

  /*
  |--------------------------------------------------------------------------
  | Invoices
  |--------------------------------------------------------------------------
  */

  invoice: () => import("@/system/api/endpoints/billing/invoice"),
  /*
  |--------------------------------------------------------------------------
  | Purchase Order Request
  |--------------------------------------------------------------------------
  */

  purchaseOrderRequest: () =>
    import("@/system/api/endpoints/billing/purchase-order-request"),

  report: () => import("@/system/api/endpoints/report"),

  webhook: () => import("@/system/api/endpoints/webhook"),
} as const;

export type EndpointModule = keyof typeof endpoints;

export const endpoint = <T extends EndpointModule>(key: T) => endpoints[key];
