const endpoints = {
  auth: () => import("@/system/api/endpoints/user-management/auth"),
  adminAuth: () => import("@/system/api/endpoints/user-management/admin-auth"),
  user: () => import("@/system/api/endpoints/user-management/user"),
  session: () => import("@/system/api/endpoints/user-management/session"),
} as const;

export type EndpointModule = keyof typeof endpoints;

export const endpoint = <T extends EndpointModule>(key: T) => endpoints[key];
