"use client";

import DataGridActions from "@/ui/datagrid/actions";
import type { DataGridActionsProps } from "@/ui/datagrid/actions";

import useAccess from "./hook";

/*
|--------------------------------------------------------------------------
| PermissionActions
|--------------------------------------------------------------------------
| Datagrid row actions with `permission` (frontend key, e.g. `invoice.update`).
| Denied actions are hidden; the ui kit datagrid is untouched.
*/

const PermissionActions = <T extends { id: number }>({
  actions,
  ...props
}: DataGridActionsProps<T>) => {
  const { can } = useAccess();

  const allowed = actions.filter((action) => can(action.permission));

  if (!allowed.length) {
    return null;
  }

  return <DataGridActions {...props} actions={allowed} />;
};

export default PermissionActions;
