import type { Prisma } from "@/generated/prisma/client";
import { AuthUser } from "@/types/auth";

// The only place that decides which declarations a user may see. Use it for
// every read: lists, details and files.
//
// Declarants and Admins see their whole organisation. Brokers see declarations
// waiting for them and ones they have already decided.
const visibleDeclarations = (user: AuthUser): Prisma.DeclarationWhereInput => {
  const { id: userId, organisationId, role } = user;

  if (role !== "BROKER") {
    return { organisationId };
  }

  return {
    organisationId,
    OR: [
      {
        status: "IN_REVIEW",
        reviews: { some: { userId, decision: "PENDING" } },
      },
      { reviews: { some: { userId, decision: { not: "PENDING" } } } },
    ],
  };
};

export { visibleDeclarations };
