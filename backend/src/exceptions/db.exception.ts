import { ErrorSource } from "@/enums/system";
import { AppError } from "./_base";

class DatabaseError extends AppError {
	constructor(message = "Database operation failed") {
		super(message, 500, ErrorSource.DATABASE);
	}
}

class DatabaseConnectionError extends DatabaseError {
	constructor(message = "Database connection failed") {
		super(message);
	}
}

class DatabaseTimeoutError extends DatabaseError {
	constructor(message = "Database operation timed out") {
		super(message);
	}
}

class DuplicateKeyError extends DatabaseError {
	constructor(message = "Duplicate record exists") {
		super(message);
	}
}

class InvalidIdentifierError extends DatabaseError {
	constructor(message = "Invalid identifier") {
		super(message);
	}
}

class DocumentValidationError extends DatabaseError {
	constructor(message = "Document validation failed") {
		super(message);
	}
}

class TransactionError extends DatabaseError {
	constructor(message = "Transaction failed") {
		super(message);
	}
}

class WriteConflictError extends DatabaseError {
	constructor(message = "Write conflict occurred") {
		super(message);
	}
}

class QueryError extends DatabaseError {
	constructor(message = "Database query failed") {
		super(message);
	}
}

class DatabaseAuthenticationError extends DatabaseError {
	constructor(message = "Database authentication failed") {
		super(message);
	}
}

class DatabaseAuthorizationError extends DatabaseError {
	constructor(message = "Database authorization failed") {
		super(message);
	}
}

class DatabaseUnavailableError extends DatabaseError {
	constructor(message = "Database service unavailable") {
		super(message);
	}
}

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
};
