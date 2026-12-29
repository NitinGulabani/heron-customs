import { PermissionItem } from "./type";
const resolveDependencies = (
  selectedKeys: Set<string>,
  permissions: PermissionItem[],
): Set<string> => {
  const permissionByKey = new Map(
    permissions.map((permission) => [permission.key, permission]),
  );

  const resolved = new Set(selectedKeys);
  const queue = [...selectedKeys];
  console.warn(`Queue: ${queue}`);
  while (queue.length > 0) {
    const key = queue.shift()!;
    const permission = permissionByKey.get(key);
    console.warn(`Permission: ${key}`, permission);
    for (const dependency of permission?.dependencies ?? []) {
      if (!permissionByKey.has(dependency)) {
        console.warn(`Permission dependency not found: ${dependency}`);
        continue;
      }

      if (!resolved.has(dependency)) {
        resolved.add(dependency);
        queue.push(dependency);
      }
    }
  }

  return resolved;
};

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[char]!,
  );

const getDependencyTitle = (
  permissionKey: string,
  permissions: PermissionItem[],
  selectedKeys: Set<string>,
) => {
  const requiredPermission = permissions.find(
    (permission) => permission.key === permissionKey,
  );

  if (!requiredPermission) return "";

  const dependentPermissions = permissions.filter((permission) => {
    if (!selectedKeys.has(permission.key)) return false;
    if (permission.key === permissionKey) return false;

    return resolveDependencies(new Set([permission.key]), permissions).has(
      permissionKey,
    );
  });

  const rootPermissions = dependentPermissions.filter(
    (permission) =>
      !dependentPermissions.some(
        (other) =>
          other.key !== permission.key &&
          resolveDependencies(new Set([other.key]), permissions).has(
            permission.key,
          ),
      ),
  );

  if (!rootPermissions.length) return "";

  const formatPermission = (permission: PermissionItem) => `
    <div class="mt-1">
      <span class="font-medium">${escapeHtml(permission.name)}</span>
      <span class="text-muted-foreground">
        (${escapeHtml(permission.moduleName)})
      </span>
    </div>
  `;

  return `
    <div class="flex flex-col gap-2">
      <p class="font-medium">
        To unlock this permission, uncheck:
      </p>

      <div>
        ${rootPermissions.map(formatPermission).join("")}
      </div>
    </div>
  `;
};
export { resolveDependencies, getDependencyTitle };
