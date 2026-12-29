const middlewares = {
  auth: () => import("@/middlewares/auth"),
  permission: () => import("@/middlewares/permission"),
} as const;

const middleware = <T extends keyof typeof middlewares>(key: T) =>
  middlewares[key];

export { middleware, middlewares };
