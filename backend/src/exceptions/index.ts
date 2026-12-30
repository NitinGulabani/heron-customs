export { AppError } from "./_base";
export {
  BadRequest,
  Unauthorized,
  Forbidden,
  NotFound,
  Conflict,
  Validation,
  PayloadTooLarge,
  RateLimit,
  MethodNotAllowed,
  ServerError,
  Expired,
  SessionExpired,
} from "./http.exception";

export {
  DatabaseError,
  DatabaseConnectionError,
  DatabaseTimeoutError,
  DuplicateKeyError,
  InvalidIdentifierError,
  DocumentValidationError,
  TransactionError,
  WriteConflictError,
  QueryError,
  DatabaseAuthenticationError,
  DatabaseAuthorizationError,
  DatabaseUnavailableError,
} from "./db.exception";
