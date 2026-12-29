"use client";

import { useRouter } from "next/navigation";

import { Button, Icon } from "@/ui";

import { useRedirect } from "@/hooks";
import { ErrorAction } from "@/system/api/helper/error";

import { TONE_CLASS } from "./constant";
import { resolveError } from "./helper";
import type { ErrorProps } from "./type";

/*
|--------------------------------------------------------------------------
| Error
|--------------------------------------------------------------------------
| Friendly error state resolved from an HTTP status number (`useApi().status`).
| When `action` is UPGRADE_PLAN, show an Upgrade CTA instead of a generic 403.
| For permission-aware guarding use `Error` from `@/components/toolkit`.
*/

const ErrorState = ({
  status,
  code,
  action,
  title,
  message,
  icon,
  onRetry,
  className = "",
}: ErrorProps) => {
  const router = useRouter();
  const { redirect } = useRedirect();

  const definition = resolveError(status);
  const upgrade = action === ErrorAction.UPGRADE_PLAN;

  return (
    <div
      className={`flex min-h-[60vh] w-full items-center justify-center p-6 ${className}`}
    >
      <div className="flex max-w-md flex-col items-center gap-6 text-center">
        <div
          className={`flex size-24 items-center justify-center rounded-full ${TONE_CLASS[definition.tone]}`}
        >
          <Icon icon={icon ?? definition.icon} size={42} />
        </div>

        <div className="space-y-2">
          {status ? (
            <p className="text-5xl font-bold tracking-tight text-foreground">
              {status}
            </p>
          ) : null}

          <h2 className="text-xl font-semibold text-foreground">
            {title ??
              (upgrade ? "Upgrade required" : definition.title)}
          </h2>

          <p className="text-sm text-muted-foreground">
            {message ??
              (upgrade
                ? "This module is not included in your active subscription. Upgrade your plan to continue."
                : definition.message)}
          </p>

          {code ? (
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              {code}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            icon="arrowLeft"
            label="Go back"
            onClick={() => router.back()}
          />

          {onRetry ? (
            <Button
              type="button"
              icon="refresh"
              label="Try again"
              onClick={onRetry}
            />
          ) : null}

          <Button
            type="button"
            variant="outline"
            label="Dashboard"
            onClick={() => redirect("dashboard")}
          />
        </div>
      </div>
    </div>
  );
};

export { ErrorState };
