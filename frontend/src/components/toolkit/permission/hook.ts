import { useCallback } from "react";

import { usePermission } from "@/hooks";

import { resolvePermission } from "./helper";

/*
|--------------------------------------------------------------------------
| useAccess
|--------------------------------------------------------------------------
| `can("invoice.create")` — frontend key in, backend key resolved via config.
| No permission → allowed. Several keys → all must be granted.
| Super admin bypass lives in `usePermission`.
*/

const useAccess = () => {
  const { hasPermission } = usePermission();

  const can = useCallback(
    (permission?: string | string[] | null) => {
      if (!permission) {
        return true;
      }

      const keys = Array.isArray(permission) ? permission : [permission];

      return keys.every((key) => hasPermission(resolvePermission(key)));
    },
    [hasPermission],
  );

  return { can };
};

export default useAccess;
