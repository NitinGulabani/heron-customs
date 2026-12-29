const controllers = {
  auth: () => import("@/controllers/auth"),
  adminAuth: () => import("@/controllers/admin-auth"),
  user: () => import("@/controllers/user"),
  session: () => import("@/controllers/session"),
} as const;

const controller = <T extends keyof typeof controllers>(key: T) =>
  controllers[key];

export { controller, controllers };
