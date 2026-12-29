/*
|--------------------------------------------------------------------------
| Error Code
|--------------------------------------------------------------------------
| Keep in sync with billaro_backend/src/config/error.
*/

const ErrorCode = {
  BAD_REQUEST: "BAD_REQUEST",
  UNAUTHORIZED: "UNAUTHORIZED",
  INSUFFICIENT_PERMISSION: "INSUFFICIENT_PERMISSION",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  EXPIRED: "EXPIRED",
  RATE_LIMIT: "RATE_LIMIT",
  SYSTEM_ERROR: "SYSTEM_ERROR",
} as const;

/*
|--------------------------------------------------------------------------
| Error Action
|--------------------------------------------------------------------------
*/

const ErrorAction = {
  NONE: "NONE",
  PREVENT: "PREVENT",
  LOGIN: "LOGIN",
  RETRY: "RETRY",
  UPGRADE_PLAN: "UPGRADE_PLAN",
} as const;

type ErrorCodeType = (typeof ErrorCode)[keyof typeof ErrorCode];
type ErrorActionType = (typeof ErrorAction)[keyof typeof ErrorAction];

export { ErrorCode, ErrorAction };
export type { ErrorCodeType, ErrorActionType };
