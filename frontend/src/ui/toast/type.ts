import { ThemeStatus } from "../theme";

type ToastSeverity = ThemeStatus | "warn";

type ToastType = {
  severity: ToastSeverity;
  summary?: string;
  detail: string;
  life?: number;
};

type ToastProps = {
  show: (payload: ToastType) => void;
  clear: () => void;
};

export type { ToastProps, ToastType, ToastSeverity };
