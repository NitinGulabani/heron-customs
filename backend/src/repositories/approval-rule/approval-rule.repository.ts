import { Prisma } from "@/generated/prisma/client";
import { ApprovalRule, AuditLog } from "@/models";
import { findMatches } from "./match-query";

const ruleSelectQuery = {
  id: true,
  name: true,
  position: true,
  isActive: true,
  matchType: true,
  conditions: true,
  outcome: true,
  requiredApprovals: true,
  approverGroup: true,
  approverUserIds: true,
  priority: true,
  rejectReason: true,
} satisfies Prisma.ApprovalRuleSelect;

type ApprovalRuleType = Prisma.ApprovalRuleGetPayload<{ select: typeof ruleSelectQuery }>;

// In the order in which they are checked
const findRules = async (organisationId: number, filter: { isActive?: boolean } = {}) => {
  return ApprovalRule.findMany({
    where: { organisationId, ...filter },
    select: ruleSelectQuery,
    orderBy: [{ position: "asc" }, { id: "asc" }],
  });
};

const findRuleById = async (id: number, organisationId: number) => {
  return ApprovalRule.findFirst({ where: { id, organisationId }, select: ruleSelectQuery });
};

const createRule = async (data: Prisma.ApprovalRuleUncheckedCreateInput) => {
  return ApprovalRule.create({ data, select: ruleSelectQuery });
};

// Check that the rule belongs to the organisation first
const updateRule = async (id: number, data: Prisma.ApprovalRuleUncheckedUpdateInput) => {
  return ApprovalRule.update({ where: { id }, data, select: ruleSelectQuery });
};

const removeRule = async (id: number) => {
  await ApprovalRule.delete({ where: { id } });
};

const savedName = (changes: Prisma.JsonValue) => {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) return null;
  const name = changes.name;
  return Array.isArray(name) && typeof name[0] === "string" ? name[0] : null;
};

// Also for deleted rules, which have their last name in the audit entry that
// deleted them
const findRuleNames = async (organisationId: number, ids: number[]) => {
  const rules = await ApprovalRule.findMany({
    where: { organisationId, id: { in: ids } },
    select: { id: true, name: true },
  });
  const deleted = await AuditLog.findMany({
    where: {
      organisationId,
      entityType: "APPROVAL_RULE",
      entityId: { in: ids },
      action: "removed",
    },
    select: { entityId: true, changes: true },
  });

  return new Map([
    ...ids.map((id): [number, string] => [id, `Rule ${id}`]),
    ...rules.map(({ id, name }): [number, string] => [id, name]),
    ...deleted.map(({ entityId, changes }): [number, string] => [
      entityId,
      savedName(changes) ?? `Rule ${entityId}`,
    ]),
  ]);
};

const ApprovalRuleRepository = {
  find: findRules,
  findById: findRuleById,
  findNames: findRuleNames,
  create: createRule,
  update: updateRule,
  remove: removeRule,
  findMatches,
};

export default ApprovalRuleRepository;
export type { ApprovalRuleType };
