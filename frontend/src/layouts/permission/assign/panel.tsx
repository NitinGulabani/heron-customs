"use client";

import { useEffect, useMemo } from "react";

import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/ui/button";
import { Empty } from "@/ui/error/empty";

import { useApi, useApiMutation, usePermission } from "@/hooks";

import ModulePermission from "./module-permission";

import { AssignFormType, AssignPanelProps, PermissionItem } from "./type";
import { resolveDependencies } from "./helper";
import { useUser } from "@/stores/user";
import { UserRole } from "@/enums";
import { ASSIGN_CONFIG } from "./config";

const AssignPanel = ({ type, selectedId }: AssignPanelProps) => {
  const { user } = useUser();
  const config = ASSIGN_CONFIG[type];

  const detailEndpoint = config.detailEndpoint;
  const assignEndpoint = config.assignEndpoint;

  const { hasModuleAccess } = usePermission();
  /**
   * ----------------------------------------------------------------------
   * Selected item
   * ----------------------------------------------------------------------
   */

  const { data: selectedItem, isLoading: itemLoading } = useApi({
    endpoint: detailEndpoint,
    params: {
      id: String(selectedId),
    },
    enabled: Boolean(selectedId),
  });

  /**
   * ----------------------------------------------------------------------
   * Available modules / permissions
   * ----------------------------------------------------------------------
   */

  const { data: modules, isLoading: moduleLoading } = useApi({
    endpoint: "module.list",
    enabled: Boolean(selectedId),
    query: {
      page: 1,
      limit: 50,
    },
  });

  const availableModules = useMemo(
    () =>
      (modules ?? []).filter((module: any) => {
        // Theme (and similar storage-only modules) stay in moduleConfig for
        // settings rows, but must not show as their own permission group.
        if (module.key === "theme") {
          return false;
        }

        if (!(module.permissions ?? []).length) {
          return false;
        }

        return hasModuleAccess({ moduleId: module.id });
      }),
    [modules, hasModuleAccess],
  );
  /**
   * ----------------------------------------------------------------------
   * Currently assigned permissions
   * ----------------------------------------------------------------------
   */

  const { data: assignedPermissions, isLoading: assignedLoading } = useApi({
    endpoint: "permission.assigned",
    query: {
      id: String(selectedId),
      type,
    },
    enabled: Boolean(selectedId),
  });

  /**
   * ----------------------------------------------------------------------
   * Permission list
   * ----------------------------------------------------------------------
   */

  const permissions = useMemo(() => {
    return (modules ?? []).flatMap((module: any) =>
      (module.permissions ?? []).map((permission: any) => ({
        ...permission,
        moduleName: module.name,
      })),
    );
  }, [modules]);

  const permissionById = useMemo(
    () =>
      new Map(
        permissions.map((permission: PermissionItem) => [
          String(permission.id),
          permission,
        ]),
      ),
    [permissions],
  );

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    const changedPermission = permissionById.get(permissionId);

    if (!changedPermission) return;

    const currentValues = getValues("permissions");
    const currentSelectedKeys = new Set(
      permissions
        .filter((permission: PermissionItem) =>
          Boolean(currentValues[String(permission.id)]),
        )
        .map((permission: PermissionItem) => permission.key),
    );

    if (checked) {
      currentSelectedKeys.add(changedPermission?.key);
    } else {
      currentSelectedKeys.delete(changedPermission?.key);
    }

    const resolvedKeys = resolveDependencies(
      currentSelectedKeys as Set<string>,
      permissions as PermissionItem[],
    );

    for (const permission of permissions as PermissionItem[]) {
      setValue(
        `permissions.${String(permission.id)}` as `permissions.${string}`,
        resolvedKeys.has(permission.key),
        { shouldDirty: true, shouldValidate: true },
      );
    }
  };

  /**
   * ----------------------------------------------------------------------
   * Default values
   *
   * Start every permission as false.
   * Then apply the assigned permission map returned by the API.
   * ----------------------------------------------------------------------
   */

  const defaultValues = useMemo<AssignFormType>(() => {
    const permissionValues = permissions.reduce(
      (result: Record<string, boolean>, permission: any) => {
        const permissionId = String(permission.id);

        result[permissionId] = assignedPermissions?.[permissionId] ?? false;

        return result;
      },
      {},
    );

    return {
      permissions: permissionValues,
    };
  }, [permissions, assignedPermissions]);

  const { control, handleSubmit, reset, setValue, getValues } =
    useForm<AssignFormType>({
      defaultValues,
    });

  const watchedPermissions = useWatch({
    control,
    name: "permissions",
  });

  const selectedPermissionKeys = useMemo(
    () =>
      new Set(
        permissions
          .filter((permission: PermissionItem) =>
            Boolean(watchedPermissions?.[String(permission.id)]),
          )
          .map((permission: PermissionItem) => permission.key),
      ),
    [permissions, watchedPermissions],
  );

  const { mutate, isPending } = useApiMutation();

  const requiredPermissionKeys = useMemo(() => {
    const requiredKeys = new Set<string>();

    for (const key of selectedPermissionKeys) {
      const dependencies = resolveDependencies(
        new Set([key as string]),
        permissions,
      );

      for (const dependency of dependencies) {
        if (dependency !== key) {
          requiredKeys.add(dependency);
        }
      }
    }

    return requiredKeys;
  }, [permissions, selectedPermissionKeys]);
  /**
   * ----------------------------------------------------------------------
   * Reset form whenever modules or assigned permissions change
   * ----------------------------------------------------------------------
   */

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  /**
   * ----------------------------------------------------------------------
   * Submit
   * ----------------------------------------------------------------------
   */

  const submit = handleSubmit((formData) => {
    mutate({
      endpoint: assignEndpoint,
      data: {
        [config.idField]: String(selectedId),
        permissions: formData.permissions,
      },
    });
  });
  /**
   * ----------------------------------------------------------------------
   * Empty state
   * ----------------------------------------------------------------------
   */

  if (!selectedId) {
    return (
      <div className="flex min-h-0 flex-col rounded-lg border border-border">
        <Empty
          icon="folderOpen"
          message={
            type === "role"
              ? "Select a role to assign permissions"
              : "Select a user to assign permissions"
          }
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-border">
      {/* Header */}

      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border p-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">
            {type === "role" ? "Role Permissions" : "User Permissions"}
          </h2>

          <p className="mt-0.5 truncate text-sm text-foreground">
            {selectedItem?.name ?? ""}
          </p>
        </div>

        <Button
          type="button"
          icon="save"
          label="Save Changes"
          loading={isPending}
          onClick={submit}
        />
      </div>

      {/* Permissions */}

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="mb-3 rounded-lg border border-border bg-muted/20 p-3">
          <div className="text-sm font-semibold text-foreground">
            Module access
          </div>

          <div className="mt-0.5 text-xs text-foreground">
            Toggle capabilities per module.
          </div>
        </div>

        {moduleLoading || itemLoading || assignedLoading ? (
          <div className="py-10 text-center text-sm text-foreground">
            Loading permissions...
          </div>
        ) : (
          <div className="space-y-2">
            {(availableModules ?? []).map((module: any) => (
              <ModulePermission
                key={module.id}
                module={module}
                control={control}
                setValue={setValue}
                allPermissions={permissions}
                onPermissionChange={handlePermissionChange}
                selectedPermissionKeys={selectedPermissionKeys}
                requiredPermissionKeys={requiredPermissionKeys}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignPanel;
