import { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/helper/user.helper";
import { Conflict, NotFound, Validation } from "@/exceptions";
import approvalRuleMessages from "@/messages/approval-rule";
import { AuditLog, Importer, User } from "@/models";
import { lockRow, transaction } from "@/providers/database";
import { ApprovalRuleRepository, ApprovalRuleType } from "@/repositories/approval-rule";
import { RuleDto } from "@/schemas/approval-rule";
import { AuditService, Changes } from "@/services/audit";
import { AuthUser } from "@/types/auth";
import { BaseType, ListType } from "@/types/api/service";

const ruleRepo = ApprovalRuleRepository;

const AUDITED_FIELDS = [
  "name",
  "isActive",
  "matchType",
  "conditions",
  "outcome",
  "requiredApprovals",
  "approverGroup",
  "approverUserIds",
  "priority",
  "rejectReason",
] as const;

// Submitting holds a shared lock on the organisation, so a declaration is
// always checked against the rules from before or after a change, never a mix
const changeRules = async <T>(user: AuthUser, change: () => Promise<T>) => {
  const { organisationId } = user;

  return transaction(
    async () => {
      await lockRow({ table: "organisations", id: organisationId, organisationId, mode: "update" });
      return change();
    },
    { timeout: 30_000 },
  );
};

const findOwn = async (id: number, { organisationId }: AuthUser) => {
  const rule = await ruleRepo.findById(id, organisationId);
  if (!rule) throw new NotFound(approvalRuleMessages.notFound);
  return rule;
};

// The importers and people in a rule must be from the same organisation
const checkReferences = async (data: RuleDto, organisationId: number) => {
  const errors: Record<string, string> = {};

  const importers = await Importer.findMany({
    where: {
      organisationId,
      id: {
        in: data.conditions.flatMap(({ field, value }) => (field === "IMPORTER" ? value : [])),
      },
    },
    select: { id: true },
  });
  const known = new Set(importers.map(({ id }) => id));

  data.conditions.forEach((condition, index) => {
    if (condition.field !== "IMPORTER") return;
    if ([condition.value].flat().some((id) => !known.has(id))) {
      errors[`conditions.${index}.value`] = approvalRuleMessages.condition.importerNotFound;
    }
  });

  if (data.outcome === "REQUIRE_APPROVALS" && data.approverGroup === "NAMED_USERS") {
    const ids = [...new Set(data.approverUserIds)];
    const found = await User.count({
      where: {
        organisationId,
        id: { in: ids },
        isActive: true,
        role: { in: ["BROKER", "ADMIN"] },
      },
    });
    if (found !== ids.length) errors.approverUserIds = approvalRuleMessages.badUsers;
  }

  if (Object.keys(errors).length) throw new Validation(errors);
};

// Only the fields of the chosen outcome are kept
const toRow = (data: RuleDto) => {
  const isApproval = data.outcome === "REQUIRE_APPROVALS";
  const isNamed = isApproval && data.approverGroup === "NAMED_USERS";

  return {
    name: data.name,
    isActive: data.isActive,
    matchType: data.matchType,
    conditions: data.conditions,
    outcome: data.outcome,
    requiredApprovals: isApproval ? data.requiredApprovals : null,
    approverGroup: isApproval ? data.approverGroup : null,
    approverUserIds: isNamed ? [...new Set(data.approverUserIds)] : Prisma.DbNull,
    priority: isApproval ? data.priority : null,
    rejectReason: isApproval ? null : data.rejectReason,
  };
};

// MySQL sorts the keys of saved JSON, so compare without looking at their order
const sorted = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sorted);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => [key, sorted(item)]),
  );
};

const compare = (before: ApprovalRuleType | null, after: ApprovalRuleType | null) => {
  const changes: Changes = {};
  for (const field of AUDITED_FIELDS) {
    const [old, current] = [before?.[field] ?? null, after?.[field] ?? null];
    if (JSON.stringify(sorted(old)) !== JSON.stringify(sorted(current))) {
      changes[field] = [old, current];
    }
  }
  return changes;
};

const audit = (user: AuthUser, entityId: number, action: string, changes: Changes) => {
  return AuditService.record({ user, entityType: "APPROVAL_RULE", entityId, action, changes });
};

const create = async ({ data, user }: BaseType & { data: RuleDto }) => {
  const actor = requireUser(user);
  const { organisationId } = actor;

  return changeRules(actor, async () => {
    await checkReferences(data, organisationId);

    const last = (await ruleRepo.find(organisationId)).at(-1);
    const rule = await ruleRepo.create({
      ...toRow(data),
      organisationId,
      position: (last?.position ?? 0) + 1,
    });
    await audit(actor, rule.id, "created", compare(null, rule));

    return rule;
  });
};

const list = async ({ user }: BaseType) => {
  return ruleRepo.find(requireUser(user).organisationId);
};

const approvers = async ({ user }: BaseType) => {
  return User.findMany({
    where: {
      organisationId: requireUser(user).organisationId,
      isActive: true,
      role: { in: ["BROKER", "ADMIN"] },
    },
    select: { id: true, name: true, role: true },
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
};

const update = async ({ id, data, user }: BaseType & { id: number; data: RuleDto }) => {
  const actor = requireUser(user);

  return changeRules(actor, async () => {
    const current = await findOwn(id, actor);
    await checkReferences(data, actor.organisationId);

    const rule = await ruleRepo.update(id, toRow(data));
    const changes = compare(current, rule);
    if (Object.keys(changes).length) await audit(actor, id, "updated", changes);

    return rule;
  });
};

const updateStatus = async ({
  id,
  isActive,
  user,
}: BaseType & { id: number; isActive: boolean }) => {
  const actor = requireUser(user);

  return changeRules(actor, async () => {
    const current = await findOwn(id, actor);
    if (current.isActive === isActive) return current;

    const rule = await ruleRepo.update(id, { isActive });
    await audit(actor, id, isActive ? "turned_on" : "turned_off", compare(current, rule));

    return rule;
  });
};

const reorder = async ({ ids, user }: BaseType & { ids: number[] }) => {
  const actor = requireUser(user);
  const { organisationId } = actor;

  return changeRules(actor, async () => {
    const current = new Map((await ruleRepo.find(organisationId)).map((rule) => [rule.id, rule]));

    // Every rule exactly once, or someone added or deleted one in the meantime
    const isComplete =
      ids.length === current.size &&
      new Set(ids).size === ids.length &&
      ids.every((id) => current.has(id));
    if (!isComplete) throw new Conflict(approvalRuleMessages.orderChanged);

    for (const [index, id] of ids.entries()) {
      const position = index + 1;
      const old = current.get(id)?.position ?? null;
      if (old === position) continue;

      await ruleRepo.update(id, { position });
      await audit(actor, id, "reordered", { position: [old, position] });
    }

    return ruleRepo.find(organisationId);
  });
};

// Declarations keep the name of the rule that decided them
const remove = async ({ id, user }: BaseType & { id: number }) => {
  const actor = requireUser(user);

  return changeRules(actor, async () => {
    const current = await findOwn(id, actor);
    await ruleRepo.remove(id);
    await audit(actor, id, "removed", compare(current, null));

    return { id };
  });
};

const savedName = (changes: Prisma.JsonValue) => {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) return null;
  const name = changes.name;
  return Array.isArray(name) && typeof name[0] === "string" ? name[0] : null;
};

const history = async ({ query = {}, user }: ListType) => {
  const { organisationId } = requireUser(user);
  const [page, limit] = [Number(query.page ?? 1), Number(query.limit ?? 10)];
  const where = { organisationId, entityType: "APPROVAL_RULE" } as const;

  const total = await AuditLog.count({ where });
  const entries = await AuditLog.findMany({
    where,
    select: {
      id: true,
      entityId: true,
      action: true,
      changes: true,
      createdAt: true,
      user: { select: { id: true, name: true } },
    },
    orderBy: { id: "desc" },
    skip: (page - 1) * limit,
    take: limit,
  });

  // A deleted rule has its last name in the entry that deleted it
  const names = new Map((await ruleRepo.find(organisationId)).map(({ id, name }) => [id, name]));
  const deleted = await AuditLog.findMany({
    where: { ...where, action: "removed", entityId: { in: entries.map(({ entityId }) => entityId) } },
    select: { entityId: true, changes: true },
  });
  for (const { entityId, changes } of deleted) {
    names.set(entityId, savedName(changes) ?? `Rule ${entityId}`);
  }

  return {
    data: entries.map(({ entityId, ...entry }) => ({
      ...entry,
      ruleId: entityId,
      ruleName: names.get(entityId) ?? `Rule ${entityId}`,
    })),
    total,
    page,
    limit,
  };
};

const ApprovalRuleService = {
  create,
  list,
  approvers,
  update,
  updateStatus,
  reorder,
  remove,
  history,
};

export default ApprovalRuleService;
