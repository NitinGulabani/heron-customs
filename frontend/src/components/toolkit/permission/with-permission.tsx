"use client";

import type { ComponentType } from "react";

import { Button as UiButton, IconButton as UiIconButton } from "@/ui/button";

import useAccess from "./hook";
import type { PermissionInput } from "./type";

/*
|--------------------------------------------------------------------------
| withPermission
|--------------------------------------------------------------------------
| Wraps a ui kit component. Same props and styling, plus `permission`.
| Without permission the component is not rendered at all (hidden).
*/

type Permitted<P> = Omit<P, "permission"> & {
  permission?: PermissionInput;
};

const withPermission = <P extends { permission?: string }>(
  Component: ComponentType<P>,
) => {
  const Permission = ({ permission, ...props }: Permitted<P>) => {
    const { can } = useAccess();

    if (!can(permission)) {
      return null;
    }

    return <Component {...(props as unknown as P)} />;
  };

  Permission.displayName = `withPermission(${Component.displayName ?? Component.name ?? "Component"})`;

  return Permission;
};

const PermissionedButton = withPermission(UiButton);

const PermissionedIconButton = withPermission(UiIconButton);

export {
  withPermission,
  PermissionedButton as Button,
  PermissionedIconButton as IconButton,
};
