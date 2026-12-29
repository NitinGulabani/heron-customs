const endpoints = {
  auth: () => import("@/config/api/endpoints/auth"),
  adminAuth: () => import("@/config/api/endpoints/admin-auth"),
  user: () => import("@/config/api/endpoints/user"),
  session: () => import("@/config/api/endpoints/session"),
} as const;

export const endpoint = <T extends keyof typeof endpoints>(key: T) =>
  endpoints[key];
