import { useCallback } from "react";

import { UserRole } from "@/enums/user";

import { useUser } from "@/stores/user";
import { ModuleAccessParams } from "./type";

const EMPTY_PERMISSIONS: Record<string, boolean> = {};

const usePermission = () => {
  const user = useUser((state) => state.user);

  const permissions = user?.permissions ?? EMPTY_PERMISSIONS;
  const features = user?.features ?? {};

  const hasPermission = useCallback(
    (permission: string) => {
      if (user?.role?.key === UserRole.SUPER_ADMIN) {
        return true;
      }

      return permissions[permission] === true;
    },
    [user?.role?.key, permissions],
  );

  const hasModuleAccess = useCallback(
    ({ moduleId }: ModuleAccessParams): boolean => {
      if (user?.role?.key === UserRole.SUPER_ADMIN) {
        return true;
      }

      const expiryDate = features[String(moduleId)];

      // Core module
      if (expiryDate === undefined) return true;

      // Included but not activated
      if (expiryDate === null) return false;

      const expiryTime = new Date(expiryDate).getTime();

      return Number.isFinite(expiryTime) && expiryTime > Date.now();
    },
    [user?.role?.key, features],
  );

  return {
    permissions,
    hasPermission,
    hasModuleAccess,
  };
};

export default usePermission;
