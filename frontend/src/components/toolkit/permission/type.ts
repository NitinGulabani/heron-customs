import type { permissionMap } from "./config";

/*
|--------------------------------------------------------------------------
| Config
|--------------------------------------------------------------------------
| prefix  → backend permission module (`invoices` in `invoices.create`)
| actions → frontend action → backend action overrides.
|           Omitted actions use the same name on both sides.
*/

type PermissionModuleConfig = {
  prefix: string;
  actions?: Record<string, string>;
  /** Backend `Module.key` for plan features when it differs from `prefix`. */
  moduleKey?: string;
};

type PermissionMap = Record<string, PermissionModuleConfig>;

/*
|--------------------------------------------------------------------------
| Keys
|--------------------------------------------------------------------------
| Frontend key: `<module>.<action>` e.g. `invoice.create`.
| Modules follow the frontend endpoint names (`system/api/modules`).
*/

type PermissionModule = keyof typeof permissionMap;

type PermissionKey = `${PermissionModule}.${string}`;

// One key, or several keys that must ALL be granted.
type PermissionInput = PermissionKey | PermissionKey[];

export type {
  PermissionModuleConfig,
  PermissionMap,
  PermissionModule,
  PermissionKey,
  PermissionInput,
};

export type { PermissionModule as ModuleAccessModule };
