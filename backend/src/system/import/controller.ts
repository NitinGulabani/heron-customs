const controllers = {
  auth: () => import("@/controllers/auth"),
  adminAuth: () => import("@/controllers/admin-auth"),
  user: () => import("@/controllers/user"),
  session: () => import("@/controllers/session"),
  importer: () => import("@/controllers/importer"),
  port: () => import("@/controllers/port"),
  exchangeRate: () => import("@/controllers/exchange-rate"),
  setting: () => import("@/controllers/setting"),
  declaration: () => import("@/controllers/declaration"),
  approvalRule: () => import("@/controllers/approval-rule"),
  apiKey: () => import("@/controllers/api-key"),
  webhook: () => import("@/controllers/webhook"),
  report: () => import("@/controllers/report"),
  export: () => import("@/controllers/export"),
  audit: () => import("@/controllers/audit"),
  publicApi: () => import("@/controllers/public-api"),
} as const;

const controller = <T extends keyof typeof controllers>(key: T) =>
  controllers[key];

export { controller, controllers };
