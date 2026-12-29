import {
	DuplicateKeyError,
	InvalidIdentifierError,
	DocumentValidationError,
	DatabaseConnectionError,
	DatabaseTimeoutError,
	WriteConflictError,
	DatabaseAuthenticationError,
	DatabaseAuthorizationError,
	TransactionError,
} from "@/exceptions";

const CODE_MAP = {
	11000: DuplicateKeyError,
	13: DatabaseAuthorizationError,
	18: DatabaseAuthenticationError,
	112: WriteConflictError,
	251: TransactionError,
} as const;

const NAME_MAP = {
	CastError: InvalidIdentifierError,
	ValidationError: DocumentValidationError,
	VersionError: WriteConflictError,
	MongoServerSelectionError: DatabaseConnectionError,
	MongoNetworkTimeoutError: DatabaseTimeoutError,
	MongoTimeoutError: DatabaseTimeoutError,
} as const;

export function resolve(error: any) {
	const CodeException = CODE_MAP[error?.code as keyof typeof CODE_MAP];

	if (CodeException) {
		return new CodeException();
	}

	const NameException = NAME_MAP[error?.name as keyof typeof NAME_MAP];

	if (NameException) {
		return new NameException();
	}

	return error;
}
