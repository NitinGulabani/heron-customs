"use client";

import { useWatch } from "react-hook-form";

import { Badge, Icon, IconButton } from "@/ui";
import { Switch } from "@/ui/input";

import { ModulePermissionProps } from "./type";
import { getDependencyTitle } from "./helper";

const ModulePermission = ({
  module,
  control,
  onPermissionChange,
  requiredPermissionKeys,
  allPermissions,
  selectedPermissionKeys,
}: ModulePermissionProps) => {
  const permissions = module.permissions ?? [];

  const permissionValues =
    useWatch({
      control,
      name: "permissions",
    }) ?? {};

  const enabledCount = permissions.filter(
    (permission: any) => permissionValues[String(permission.id)] === true,
  ).length;

  const allEnabled =
    permissions.length > 0 && enabledCount === permissions.length;

  const handleAllChange = (value: boolean) => {
    permissions.forEach((permission: any) => {
      onPermissionChange(String(permission.id), value);
    });
  };

  return (
    <div className="rounded-lg border border-border p-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              {module.name}
            </span>

            <Badge
              label={`${enabledCount}/${permissions.length}`}
              variant="contrast"
            />
          </div>

          <div className="text-xs text-muted-foreground mt-1">
            {enabledCount === 0
              ? "No access"
              : `${enabledCount} permission${
                  enabledCount > 1 ? "s" : ""
                } enabled`}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* <span className="text-xs text-foreground">All</span> */}

          <Switch
            label="All"
            value={allEnabled}
            onChange={(value: boolean) => {
              handleAllChange(value);
            }}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {permissions.map((permission: any) => {
          const isRequired = requiredPermissionKeys.has(permission.key);

          return (
            <div
              key={permission.id}
              className="flex min-w-[120px] gap-3 items-center justify-between rounded-lg border border-border px-3 py-2"
            >
              <Switch
                name={`permissions.${permission.id}`}
                control={control}
                disabled={isRequired}
                onChange={(checked: boolean) =>
                  onPermissionChange(String(permission.id), checked)
                }
                label={permission.name}
              />

              {isRequired && (
                <IconButton
                  icon="lock"
                  className="text-primary hover:text-primary/80"
                  size="xs"
                  title={getDependencyTitle(
                    permission.key,
                    allPermissions,
                    selectedPermissionKeys,
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ModulePermission;
