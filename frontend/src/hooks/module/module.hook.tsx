"use client";

import { useMemo } from "react";

import { useApi } from "@/hooks/api";
import { usePermission } from "@/hooks/permission";
import { permissionMap } from "@/components/toolkit/permission/config";
import type { PermissionModule } from "@/components/toolkit/permission/type";

import type { ModuleAccessResult } from "./type";

/*
|--------------------------------------------------------------------------
| Module id resolution
|--------------------------------------------------------------------------
| Plan features from `auth.me` are keyed by Module.id. Pages speak frontend
| module names (`invoice`); resolve to Module.key via permissionMap, then
| to id via `module.list` (react-query cached).
*/

const resolveModuleKey = (module?: PermissionModule | null) => {
  if (!module) {
    return null;
  }

  const config = permissionMap[module];

  if (!config) {
    return null;
  }

  return ("moduleKey" in config && config.moduleKey
    ? config.moduleKey
    : config.prefix) as string;
};

const useModuleId = (moduleKey?: string | null) => {
  const { data, isLoading } = useApi({
    endpoint: "module.list",
    query: {
      page: 1,
      limit: 100,
    },
    enabled: Boolean(moduleKey),
  });

  const moduleId = useMemo(() => {
    if (!moduleKey) {
      return null;
    }

    const match = (data ?? []).find(
      (row: { key?: string; id?: number | string }) => row.key === moduleKey,
    );

    return match?.id ?? null;
  }, [data, moduleKey]);

  return {
    moduleId,
    isLoading: Boolean(moduleKey) && isLoading,
  };
};

/*
|--------------------------------------------------------------------------
| useModuleAccess
|--------------------------------------------------------------------------
| Gate screens by plan feature expiry from `auth.me` (`user.features`).
|
|   const { allowed, moduleId } = useModuleAccess("invoice");
|   const { allowed } = useModuleAccess({ moduleId: 17 });
|
| - moduleId omitted / unknown → allowed (core / not feature-gated)
| - features[id] undefined → allowed (core)
| - features[id] null → blocked (in plan, not activated)
| - features[id] past date → blocked (expired)
*/

type ModuleAccessInput =
  | PermissionModule
  | {
      moduleId?: number | string | null;
      module?: PermissionModule | null;
    }
  | null
  | undefined;

const useModuleAccess = (input?: ModuleAccessInput): ModuleAccessResult => {
  const { hasModuleAccess } = usePermission();

  const module =
    typeof input === "string"
      ? input
      : input && typeof input === "object"
        ? input.module
        : null;

  const explicitId =
    input && typeof input === "object" && "moduleId" in input
      ? input.moduleId
      : null;

  const moduleKey = resolveModuleKey(module ?? null);
  const { moduleId: resolvedId, isLoading } = useModuleId(
    explicitId == null ? moduleKey : null,
  );

  const moduleId = explicitId ?? resolvedId;

  const allowed = useMemo(() => {
    if (isLoading) {
      return true;
    }

    if (moduleId == null || moduleId === "") {
      return true;
    }

    return hasModuleAccess({ moduleId });
  }, [hasModuleAccess, isLoading, moduleId]);

  return {
    allowed,
    moduleId,
    isLoading,
  };
};

export { useModuleAccess, useModuleId, resolveModuleKey };
