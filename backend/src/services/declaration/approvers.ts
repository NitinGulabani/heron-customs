import type { ApproverGroup, Prisma, Role } from "@/generated/prisma/client";
import { AuditLog, User } from "@/models";

const ROLES: Record<ApproverGroup, Role[]> = {
  ALL_BROKERS: ["BROKER"],
  ALL_ADMINS: ["ADMIN"],
  NAMED_USERS: ["BROKER", "ADMIN"],
};

const hasApproverRole = (role: Role, group: ApproverGroup | null) => {
  return ROLES[group ?? "ALL_BROKERS"].includes(role);
};

// Everyone who ever sent this declaration for review, in any round
const findSubmitterIds = async (organisationId: number, declarationId: number) => {
  const entries = await AuditLog.findMany({
    where: { organisationId, declarationId, entityType: "DECLARATION", action: "submitted" },
    select: { userId: true },
  });
  return entries.flatMap(({ userId }) => userId ?? []);
};

type EligibleParams = {
  organisationId: number;
  group: ApproverGroup;
  userIds?: number[]; // only for named users
  excludedIds: number[]; // people who submitted the declaration
};

const findEligibleApprovers = async ({
  organisationId,
  group,
  userIds,
  excludedIds,
}: EligibleParams) => {
  const where: Prisma.UserWhereInput = {
    organisationId,
    isActive: true,
    role: { in: ROLES[group] },
    AND: [{ id: { notIn: excludedIds } }, ...(userIds ? [{ id: { in: userIds } }] : [])],
  };

  return User.findMany({
    where,
    select: { id: true, name: true, email: true, role: true },
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
};

export { findEligibleApprovers, findSubmitterIds, hasApproverRole };
