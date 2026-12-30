const schemas = {
  shared: () => import("@/schemas/shared"),
  user: () => import("@/schemas/user-management/user"),
  auth: () => import("@/schemas/user-management/auth"),
  adminAuth: () => import("@/schemas/user-management/admin-auth"),
  importer: () => import("@/schemas/importer"),
  port: () => import("@/schemas/port"),
  exchangeRate: () => import("@/schemas/exchange-rate"),
  setting: () => import("@/schemas/setting"),
  declaration: () => import("@/schemas/declaration"),
  approvalRule: () => import("@/schemas/approval-rule"),
  apiKey: () => import("@/schemas/api-key"),
  webhook: () => import("@/schemas/webhook"),
  report: () => import("@/schemas/report"),
  export: () => import("@/schemas/export"),
  audit: () => import("@/schemas/audit"),
  publicApi: () => import("@/schemas/public-api"),
} as const;

type SchemaModule = keyof typeof schemas;

const schema = <T extends `${SchemaModule}.${string}`>(key: T) => key;

export { schemas, schema };
