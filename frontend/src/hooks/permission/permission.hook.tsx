import { useCallback } from "react";

import { useUser } from "@/stores/user";
import { ModuleAccessParams } from "./type";

const EMPTY_PERMISSIONS: string[] = [];

const usePermission = () => {
  const user = useUser((state) => state.user);

  const permissions = Array.isArray(user?.permissions)
    ? user.permissions
    : EMPTY_PERMISSIONS;
  const features = user?.features ?? {};

  const hasPermission = useCallback(
    (permission: string) => {
      return permissions.includes(permission);
    },
    [permissions],
  );

  const hasModuleAccess = useCallback(
    ({ moduleId }: ModuleAccessParams): boolean => {
      const expiryDate = features[String(moduleId)];

      if (expiryDate === undefined) return true;

      if (expiryDate === null) return false;

      const expiryTime = new Date(expiryDate).getTime();

      return Number.isFinite(expiryTime) && expiryTime > Date.now();
    },
    [features],
  );

  return {
    permissions,
    hasPermission,
    hasModuleAccess,
  };
};

export default usePermission;
