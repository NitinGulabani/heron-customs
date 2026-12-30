import type { Prisma } from "@/generated/prisma/client";
import {
  declarationDetailQuery,
  declarationListQuery,
  publicDeclarationQuery,
  publicDetailQuery,
} from "./query";

// The database provider returns decimals as exact text
type WithTextDecimals<T> = T extends Prisma.Decimal
  ? string
  : T extends Date
    ? Date
    : T extends (infer Item)[]
      ? WithTextDecimals<Item>[]
      : T extends object
        ? { [Key in keyof T]: WithTextDecimals<T[Key]> }
        : T;

type DeclarationListItem = WithTextDecimals<
  Prisma.DeclarationGetPayload<{ select: typeof declarationListQuery }>
>;

type DeclarationDetail = WithTextDecimals<
  Prisma.DeclarationGetPayload<{ select: typeof declarationDetailQuery }>
>;

type PublicDeclaration = Prisma.DeclarationGetPayload<{ select: typeof publicDeclarationQuery }>;
type PublicDeclarationDetail = Prisma.DeclarationGetPayload<{ select: typeof publicDetailQuery }>;

type DeadlineGroupParams = {
  organisationId: number;
  userId?: number; // who changed the setting or the port
  portId: number;
  arrivalDate: Date;
  deadlineAt: Date;
};

export type {
  DeclarationListItem,
  DeclarationDetail,
  DeadlineGroupParams,
  PublicDeclaration,
  PublicDeclarationDetail,
};
