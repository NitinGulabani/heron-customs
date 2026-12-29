import { permissionMap } from "./config";
import type { PermissionModuleConfig } from "./type";

const modules: Record<string, PermissionModuleConfig> = permissionMap;

/*
|--------------------------------------------------------------------------
| Resolve
|--------------------------------------------------------------------------
| `invoice.create` → backend key via `permissionMap`.
| Unknown modules are returned untouched.
*/

const resolvePermission = (key: string) => {
  const [moduleKey, ...rest] = key.split(".");
  const action = rest.join(".");
  const config = modules[moduleKey];

  if (!config || !action) {
    return key;
  }

  return `${config.prefix}.${config.actions?.[action] ?? action}`;
};

export { resolvePermission };
