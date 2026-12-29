import logger from "@/config/log";
import { ErrorSource } from "@/enums/system";
import { AppError } from "@/exceptions";

const ERROR_LOGGER = {
  [ErrorSource.HTTP]: logger.warn.bind(logger),

  [ErrorSource.DATABASE]: logger.error.bind(logger),

  [ErrorSource.PAYMENT]: logger.error.bind(logger),

  [ErrorSource.STORAGE]: logger.error.bind(logger),

  [ErrorSource.MAIL]: logger.error.bind(logger),

  [ErrorSource.SYSTEM]: logger.error.bind(logger),
} as const;

function isAppError(error: unknown): error is AppError {
  return typeof error === "object" && error !== null && "statusCode" in error && "source" in error;
}

function handleError(error: unknown) {
  if (!isAppError(error)) {
    logger.error(error);

    return {
      status: 500,
      message: "Internal Server Error",
      error: "InternalServerError",
    };
  }

  ERROR_LOGGER[error.source]?.({
    name: error.name,
    message: error.message,
    stack: error.stack,
  });

  const response: {
    status: number;
    message: string;
    // error?: string;
    errors?: Record<string, string>;
  } = {
    status: error.statusCode,
    message: error.message,
  };

  if ("errors" in error && error.errors) {
    response.errors = error.errors as Record<string, string>;
  }
  //   if ("errors" in error) {
  //     response.errors = error.errors as Record<string, string>;
  //   } else {
  //     response.error = error?.message;
  //   }

  return response;
}

export { handleError };
