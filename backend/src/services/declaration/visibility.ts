import type { Prisma } from "@/generated/prisma/client";
import { AuthUser } from "@/types/auth";

// Admins, Declarants and API keys see their whole organisation
const organisationDeclarations = (organisationId: number): Prisma.DeclarationWhereInput => {
  return { organisationId };
};

// The declarations that a Broker has to decide on or has already decided
const reviewedBy = (userId: number): Prisma.DeclarationWhereInput => ({
  OR: [
    {
      status: "IN_REVIEW",
      reviews: { some: { userId, decision: "PENDING" } },
    },
    { reviews: { some: { userId, decision: { not: "PENDING" } } } },
  ],
});

// The only place that decides which declarations a user may see. Use it for
// every read: lists, details and files.
//
// Declarants and Admins see their whole organisation. Brokers see declarations
// waiting for them and ones they have already decided.
const visibleDeclarations = (user: AuthUser): Prisma.DeclarationWhereInput => {
  const { id: userId, organisationId, role } = user;

  if (role !== "BROKER") {
    return organisationDeclarations(organisationId);
  }

  return { organisationId, ...reviewedBy(userId) };
};

// Someone who was asked to decide may still act on a declaration that a
// colleague has just decided, so that they are told what happened
const decidableDeclarations = (user: AuthUser): Prisma.DeclarationWhereInput => {
  const { id: userId, organisationId } = user;

  return {
    organisationId,
    OR: [visibleDeclarations(user), { reviews: { some: { userId } } }],
  };
};

export { visibleDeclarations, decidableDeclarations, organisationDeclarations, reviewedBy };
