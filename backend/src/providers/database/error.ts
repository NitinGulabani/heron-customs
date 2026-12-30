import { Prisma } from "@/generated/prisma/client";

const hasCode = (error: unknown, code: string) => {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
};

const isUniqueError = (error: unknown) => hasCode(error, "P2002");
const isForeignKeyError = (error: unknown) => hasCode(error, "P2003");

export { isUniqueError, isForeignKeyError };
