const endpoints = {
  auth: () => import("@/config/api/endpoints/auth"),
  adminAuth: () => import("@/config/api/endpoints/admin-auth"),
  user: () => import("@/config/api/endpoints/user"),
  session: () => import("@/config/api/endpoints/session"),
  importer: () => import("@/config/api/endpoints/importer"),
  port: () => import("@/config/api/endpoints/port"),
  exchangeRate: () => import("@/config/api/endpoints/exchange-rate"),
  setting: () => import("@/config/api/endpoints/setting"),
  declaration: () => import("@/config/api/endpoints/declaration"),
  approvalRule: () => import("@/config/api/endpoints/approval-rule"),
} as const;

export const endpoint = <T extends keyof typeof endpoints>(key: T) =>
  endpoints[key];
