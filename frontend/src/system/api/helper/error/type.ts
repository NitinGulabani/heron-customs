import { ToastProps } from "@/ui/toast";
import { RefObject } from "react";

type ErrorHandlerParams = {
  error: any;
  handler?: any;
  setError?: any;
  type?: "toast" | "message";
  toast?: RefObject<ToastProps | null> | null;
};

export type { ErrorHandlerParams };
