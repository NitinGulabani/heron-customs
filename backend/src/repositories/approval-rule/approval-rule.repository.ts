import { Prisma } from "@/generated/prisma/client";
import { ApprovalRule } from "@/models";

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

const ApprovalRuleRepository = {
  find: findRules,
  findById: findRuleById,
  create: createRule,
  update: updateRule,
  remove: removeRule,
};

export default ApprovalRuleRepository;
export type { ApprovalRuleType };
