import type { Prisma } from "@/generated/prisma/client";
import { Declaration, ReviewAssignment } from "@/models";
import type { DeclarationFiltersDto } from "@/schemas/declaration";
import { AuthUser, Viewer } from "@/types/auth";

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
const visibleDeclarations = (user: Viewer): Prisma.DeclarationWhereInput => {
  const { id: userId, organisationId, role } = user;

  if (role !== "BROKER") {
    return organisationDeclarations(organisationId);
  }

  return { organisationId, ...reviewedBy(userId) };
};

// The list and its CSV export. The filters are added to what the user may see,
// so they can only narrow it.
const filteredDeclarations = (
  user: Viewer,
  filters: DeclarationFiltersDto,
): Prisma.DeclarationWhereInput => {
  const { status, brokerId, importerId, portId, arrivalFrom, arrivalTo } = filters;

  return {
    AND: [
      visibleDeclarations(user),
      { status, importerId, portId, arrivalDate: { gte: arrivalFrom, lte: arrivalTo } },
      ...(brokerId ? [reviewedBy(brokerId)] : []),
    ],
  };
};

const canSee = async (user: AuthUser, id: number) => {
  return (await Declaration.count({ where: { AND: [visibleDeclarations(user), { id }] } })) > 0;
};

// The other way round, for live updates: every Broker who sees one declaration.
// Keep it the same as reviewedBy.
const findBrokersWhoSee = async (declarationId: number) => {
  const reviews = await ReviewAssignment.findMany({
    where: {
      declarationId,
      OR: [
        { decision: "PENDING", declaration: { status: "IN_REVIEW" } },
        { decision: { not: "PENDING" } },
      ],
    },
    select: { userId: true },
  });
  return [...new Set(reviews.map(({ userId }) => userId))];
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

export {
  visibleDeclarations,
  filteredDeclarations,
  decidableDeclarations,
  organisationDeclarations,
  reviewedBy,
  canSee,
  findBrokersWhoSee,
};
