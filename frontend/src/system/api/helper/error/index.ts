import { ErrorHandlerParams } from "./type";

const handleServerError = ({
  error,
  handler,
  setError,
  type = "toast",
  toast,
}: ErrorHandlerParams) => {
  if (typeof error === "string") {
    type == "toast"
      ? handler(toast, "error", "Error", error)
      : handler({ status: "error", text: error });

    return;
  }

  if (error && typeof error === "object") {
    // Field-level validation map (legacy throw shape).
    if (setError && !("message" in error) && !("status" in error)) {
      Object.entries(error).forEach(([field, message]) => {
        setError(field, {
          type: "server",
          message: String(message),
        });
      });
      return;
    }

    // Structured ApiError — prefer its message for the toast.
    if ("message" in error && typeof (error as { message?: unknown }).message === "string") {
      const message = (error as { message: string }).message;

      type == "toast"
        ? handler(toast, "error", "Error", message)
        : handler({ status: "error", text: message });

      return;
    }

    if (setError) {
      Object.entries(error).forEach(([field, message]) => {
        setError(field, {
          type: "server",
          message: String(message),
        });
      });
      return;
    }
  }

  type == "toast"
    ? handler(toast, "error", "Error", "Something Went Wrong")
    : handler({ severity: "error", content: "Something Went Wrong" });
};

export { handleServerError };
export { ErrorCode, ErrorAction } from "./config";
export type { ErrorCodeType, ErrorActionType } from "./config";
