"use client";

import type { ReactNode } from "react";

import { Error as BaseError } from "@/components/error";
import type { ErrorProps } from "@/components/error";
import { useModuleAccess } from "@/hooks/module";
import { ErrorAction } from "@/system/api/helper/error";

import useAccess from "./hook";
import type { PermissionInput, PermissionModule } from "./type";

/*
|--------------------------------------------------------------------------
| Error (toolkit)
|--------------------------------------------------------------------------
| Same component as `@/components/error`, plus page guarding.
|
|   <Error
|     permission="invoice.create"
|     module="invoice"
|     status={status}
|     code={code}
|     action={action}
|   >
|     ...page
|   </Error>
|
| - `permission` denied      -> 403 error, children are never rendered.
| - `module` / `moduleId` denied (expired / inactive feature)
|                               -> upgrade-plan error.
| - API `action` UPGRADE_PLAN -> upgrade-plan error (honours status/code).
| - `status` >= 400          -> error for that HTTP status.
| - otherwise                -> children.
| Without children it always renders the error for `status`.
*/

type GuardProps = ErrorProps & {
  permission?: PermissionInput;
  /** Frontend permission module (`invoice`) — resolved to Module.id via hook. */
  module?: PermissionModule;
  /** Raw Module.id from auth features when already known. */
  moduleId?: number | string | null;
  children?: ReactNode;
};

const Guard = ({
  permission,
  module,
  moduleId,
  status,
  code,
  action,
  children,
  ...props
}: GuardProps) => {
  const { can } = useAccess();
  const { allowed } = useModuleAccess(
    moduleId != null || module
      ? {
          moduleId,
          module,
        }
      : null,
  );

  if (!can(permission)) {
    return <BaseError {...props} status={403} />;
  }

  if (!allowed) {
    return (
      <BaseError
        {...props}
        status={403}
        code={code}
        action={ErrorAction.UPGRADE_PLAN}
      />
    );
  }

  if (action === ErrorAction.UPGRADE_PLAN) {
    return (
      <BaseError
        {...props}
        status={status ?? 403}
        code={code}
        action={ErrorAction.UPGRADE_PLAN}
      />
    );
  }

  if (children === undefined || (status && status >= 400)) {
    return (
      <BaseError {...props} status={status} code={code} action={action} />
    );
  }

  return <>{children}</>;
};

export { Guard as Error };
export type { GuardProps as ErrorProps };
