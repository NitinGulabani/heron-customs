import { ErrorSource } from "@/enums/system";
import { AppError } from "./_base";

class HttpError extends AppError {
  constructor(message = "Request failed", statusCode: number) {
    super(message, statusCode, ErrorSource.HTTP);
  }
}

class BadRequest extends HttpError {
  constructor(message = "Bad Request") {
    super(message, 400);
  }
}

class Unauthorized extends HttpError {
  constructor(message = "Unauthorized Access") {
    super(message, 401);
  }
}

class Forbidden extends HttpError {
  constructor(message = "Forbidden") {
    super(message, 403);
  }
}

class NotFound extends HttpError {
  constructor(message = "Resource not found") {
    super(message, 404);
  }
}

class MethodNotAllowed extends HttpError {
  constructor(message = "Method not allowed") {
    super(message, 405);
  }
}

class Conflict extends HttpError {
  public readonly errors?: Record<string, string>;

  constructor(
    message = "Resource already exists",
    errors?: Record<string, string>,
  ) {
    super(message, 409);

    if (errors) {
      this.errors = errors;
    }
  }
}

class Expired extends HttpError {
  constructor(message = "Expired") {
    super(message, 410);
  }
}
class SessionExpired extends HttpError {
  constructor(message = "Session expired") {
    super(message, 419);
  }
}

class Validation extends HttpError {
  public readonly errors: Record<string, string>;

  constructor(errors: Record<string, string>, message = "Validation failed") {
    super(message, 422);
    this.errors = errors;
  }
}

class PayloadTooLarge extends HttpError {
  constructor(message = "File is too large") {
    super(message, 413);
  }
}

class RateLimit extends HttpError {
  constructor(message = "Too many requests") {
    super(message, 429);
  }
}

class ServerError extends HttpError {
  constructor(message = "Something Went wrong") {
    super(message, 500);
  }
}

export {
  BadRequest,
  Unauthorized,
  Forbidden,
  NotFound,
  MethodNotAllowed,
  Conflict,
  Validation,
  PayloadTooLarge,
  RateLimit,
  ServerError,
  Expired,
  SessionExpired,
};
