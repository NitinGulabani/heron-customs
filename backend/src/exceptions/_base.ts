import { ErrorSource } from "@/enums/system";

abstract class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly source: ErrorSource,
  ) {
    super(message);

    Object.setPrototypeOf(this, new.target.prototype);

    this.name = new.target.name;
  }
}

export { AppError };
