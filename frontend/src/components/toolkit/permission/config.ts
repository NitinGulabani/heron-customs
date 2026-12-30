import type { PermissionMap } from "./type";

/*
|--------------------------------------------------------------------------
| Permission Map
|--------------------------------------------------------------------------
| Frontend always uses `<module>.<action>` (e.g. `invoice.create`).
| This is the ONLY place that knows backend permission keys.
|
| If the backend renames a key, change it here and nothing else:
|
|   invoice: { prefix: "invoices", actions: { create: "add" } }
|   → `invoice.create` resolves to backend `invoices.add`
|
| Module names follow the frontend endpoint names (`system/api/modules`).
| Backend keys live in `billaro_backend/src/.cache/permission.ts`.
*/

const permissionMap = {
  /* User management */
  user: { prefix: "users" },
  staff: { prefix: "users" },
  session: { prefix: "sessions" },

  /* Customs */
  importer: { prefix: "importers" },
  port: { prefix: "ports" },
  exchangeRate: { prefix: "exchange_rates" },
  declaration: { prefix: "declarations" },
  approvalRule: { prefix: "approval_rules" },
  apiKey: { prefix: "api_keys" },
  webhook: { prefix: "webhooks" },
  export: { prefix: "exports" },
  audit: { prefix: "audit" },

  /* Plan & subscription */
  plan: { prefix: "plans" },
  subscription: { prefix: "subscriptions" },

  /* Role & permission */
  role: { prefix: "roles" },
  jobRole: { prefix: "designations" },
  permission: { prefix: "permissions" },

  /* Company */
  company: { prefix: "companies" },
  branch: { prefix: "branches" },

  /* Master */
  item: { prefix: "items" },
  unit: { prefix: "units" },
  customer: { prefix: "customers" },
  expense: { prefix: "expenses" },
  inventory: { prefix: "inventory", moduleKey: "inventories" },

  /* Sales & purchase */
  invoice: { prefix: "invoices" },
  quotation: { prefix: "quotations" },
  purchaseOrderRequest: { prefix: "purchase_orders" },

  /* Insights */
  dashboard: { prefix: "dashboard" },
  report: {
    prefix: "reports",
    actions: { profitLoss: "revenue" },
  },

  /* System */
  setting: {
    prefix: "settings",
    actions: {
      purchaseOrder: "purchase_order",
    },
  },
  whatsapp: {
    prefix: "whatsapp",
    actions: {
      purchaseOrder: "purchase_order",
    },
  },
  upload: { prefix: "uploads" },
  inquiry: { prefix: "inquiries" },
} as const satisfies PermissionMap;

export { permissionMap };
