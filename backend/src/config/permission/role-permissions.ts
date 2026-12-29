import { Role } from "@/generated/prisma/client";
import { permissionConfig } from "./permission.config";

const { users, sessions } = permissionConfig;

const rolePermissions: Record<Role, string[]> = {
  DECLARANT: [],
  BROKER: [users.view.key, sessions.view.key],
  ADMIN: [
    users.view.key,
    users.create.key,
    users.update.key,
    users.remove.key,
    sessions.view.key,
    sessions.remove.key,
  ],
};

const permissionsForRole = (role: Role) => {
  return rolePermissions[role] ?? [];
};

export { rolePermissions, permissionsForRole };
