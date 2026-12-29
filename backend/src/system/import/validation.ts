const schemas = {
  shared: () => import("@/schemas/shared"),
  user: () => import("@/schemas/user-management/user"),
  auth: () => import("@/schemas/user-management/auth"),
  adminAuth: () => import("@/schemas/user-management/admin-auth"),
} as const;

type SchemaModule = keyof typeof schemas;

const schema = <T extends `${SchemaModule}.${string}`>(key: T) => key;

export { schemas, schema };
