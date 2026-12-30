const middlewares = {
  auth: () => import("@/middlewares/auth"),
  permission: () => import("@/middlewares/permission"),
  invoiceUpload: () => import("@/middlewares/invoice-upload"),
  apiKey: () => import("@/middlewares/api-key"),
} as const;

const middleware = <T extends keyof typeof middlewares>(key: T) =>
  middlewares[key];

export { middleware, middlewares };
