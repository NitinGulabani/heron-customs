import { Role } from "@/generated/prisma/client";
import { permissionConfig } from "./permission.config";

const {
  users,
  sessions,
  importers,
  ports,
  exchangeRates,
  settings,
  declarations,
} = permissionConfig;

const declarantPermissions = [
  importers.view.key,
  importers.create.key,
  importers.update.key,
  ports.view.key,
  declarations.view.key,
  declarations.create.key,
  declarations.update.key,
];

const rolePermissions: Record<Role, string[]> = {
  DECLARANT: declarantPermissions,
  BROKER: [sessions.view.key, declarations.view.key],
  ADMIN: [
    ...declarantPermissions,
    ports.create.key,
    ports.update.key,
    exchangeRates.view.key,
    exchangeRates.create.key,
    exchangeRates.update.key,
    exchangeRates.remove.key,
    settings.view.key,
    settings.update.key,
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
