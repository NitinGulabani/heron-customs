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
  approvalRules,
  apiKeys,
  webhooks,
  reports,
  audit,
  exports: exportFiles, // "exports" is a reserved name in a module
} = permissionConfig;

// Everyone may export what they see in the list
const exportPermissions = [exportFiles.view.key, exportFiles.create.key];

const declarantPermissions = [
  ...exportPermissions,
  importers.view.key,
  importers.create.key,
  importers.update.key,
  ports.view.key,
  declarations.view.key,
  declarations.create.key,
  declarations.update.key,
  declarations.submit.key,
];

const rolePermissions: Record<Role, string[]> = {
  DECLARANT: declarantPermissions,
  BROKER: [
    ...exportPermissions,
    sessions.view.key,
    declarations.view.key,
    declarations.decide.key,
  ],
  ADMIN: [
    ...declarantPermissions,
    declarations.decide.key, // only when a rule asks for them
    declarations.reassign.key,
    declarations.customs.key,
    approvalRules.view.key,
    approvalRules.create.key,
    approvalRules.update.key,
    approvalRules.remove.key,
    apiKeys.view.key,
    apiKeys.create.key,
    apiKeys.revoke.key,
    webhooks.view.key,
    webhooks.create.key,
    webhooks.update.key,
    webhooks.remove.key,
    reports.view.key,
    audit.view.key,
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
