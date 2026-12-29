import { CLIENT_ERROR, ERRORS, SERVER_ERROR, UNKNOWN_ERROR } from "./constant";
import type { ErrorDefinition } from "./type";

const resolveError = (status?: number | null): ErrorDefinition => {
  if (!status) {
    return UNKNOWN_ERROR;
  }

  if (ERRORS[status]) {
    return ERRORS[status];
  }

  if (status >= 500) {
    return SERVER_ERROR;
  }

  if (status >= 400) {
    return CLIENT_ERROR;
  }

  return UNKNOWN_ERROR;
};

export { resolveError };
