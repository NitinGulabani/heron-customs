const endpoints = {
  auth: () => import("@/system/api/endpoints/user-management/auth"),
  adminAuth: () => import("@/system/api/endpoints/user-management/admin-auth"),
  user: () => import("@/system/api/endpoints/user-management/user"),
  session: () => import("@/system/api/endpoints/user-management/session"),
  importer: () => import("@/system/api/endpoints/master/importer"),
  port: () => import("@/system/api/endpoints/master/port"),
  exchangeRate: () => import("@/system/api/endpoints/master/exchange-rate"),
  setting: () => import("@/system/api/endpoints/master/setting"),
  declaration: () => import("@/system/api/endpoints/declaration/declaration"),
  approvalRule: () => import("@/system/api/endpoints/approval/approval-rule"),
  apiKey: () => import("@/system/api/endpoints/master/api-key"),
  webhook: () => import("@/system/api/endpoints/master/webhook"),
  report: () => import("@/system/api/endpoints/insight/report"),
  export: () => import("@/system/api/endpoints/declaration/export"),
  audit: () => import("@/system/api/endpoints/insight/audit"),
} as const;

export type EndpointModule = keyof typeof endpoints;

export const endpoint = <T extends EndpointModule>(key: T) => endpoints[key];
