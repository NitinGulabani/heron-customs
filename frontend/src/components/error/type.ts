import type { IconKey } from "@/ui/icon";

type ErrorTone = "danger" | "warning" | "info";

type ErrorDefinition = {
  icon: IconKey;
  tone: ErrorTone;
  title: string;
  message: string;
};

type ErrorProps = {
  /** HTTP status number, usually `status` from `useApi`. */
  status?: number | null;
  /** Machine-readable error code from the API (`useApi().code`). */
  code?: string | null;
  /** Client action hint from the API (`useApi().action`). */
  action?: string | null;
  /** Override the text resolved from `status`. */
  title?: string;
  message?: string;
  icon?: IconKey;
  /** Shows a "Try again" button. */
  onRetry?: () => void;
  className?: string;
};

export type { ErrorTone, ErrorDefinition, ErrorProps };
