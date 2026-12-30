import type { AuditEntity, Prisma } from "@/generated/prisma/client";
import { toDayRange } from "@/lib/datetime";
import { requireUser } from "@/lib/helper/user.helper";
import { ApprovalRuleRepository } from "@/repositories/approval-rule";
import { AuditEntry, AuditRepository } from "@/repositories/audit";
import { OrganisationRepository } from "@/repositories/organisation";
import { ListAuditDto } from "@/schemas/audit";
import { BaseType } from "@/types/api/service";

const auditRepo = AuditRepository;

type Names = Map<number, string>;

const toNames = (rows: { id: number; name: string }[]): Names =>
  new Map(rows.map(({ id, name }) => [id, name]));

const unique = (ids: number[]) => [...new Set(ids)];

// [old, new] of one field
const changeOf = (changes: Prisma.JsonValue, field: string): Prisma.JsonArray => {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) return [];
  const change = changes[field];
  return Array.isArray(change) ? change : [];
};

const isId = (value: unknown): value is number => typeof value === "number";
const isText = (value: unknown): value is string => typeof value === "string";

// The ids inside one side of a rule's conditions
const importersInConditions = (value: Prisma.JsonValue): number[] => {
  if (!Array.isArray(value)) return [];
  return value.flatMap((condition) => {
    if (!condition || typeof condition !== "object" || Array.isArray(condition)) return [];
    return condition.field === "IMPORTER" ? [condition.value ?? null].flat().filter(isId) : [];
  });
};

// The people, importers and ports that the changes only have ids of
const findReferences = async (organisationId: number, entries: AuditEntry[]) => {
  const inField = (field: string) =>
    entries.flatMap(({ changes }) => changeOf(changes, field).flat().filter(isId));
  const conditions = entries.flatMap(({ changes }) =>
    changeOf(changes, "conditions").flatMap(importersInConditions),
  );

  const [importers, ports, users] = await Promise.all([
    auditRepo.findImporterNames(organisationId, unique([...inField("importerId"), ...conditions])),
    auditRepo.findPortNames(organisationId, unique(inField("portId"))),
    auditRepo.findUserNames(organisationId, unique(inField("approverUserIds"))),
  ]);
  return { importers, ports, users };
};

// The names of what was changed, by its kind
const findSubjects = async (organisationId: number, entries: AuditEntry[]) => {
  const idsOf = (...types: AuditEntity[]) =>
    unique(entries.flatMap(({ entityType, entityId }) => (types.includes(entityType) ? entityId : [])));

  const [rules, keys, importers, lines] = await Promise.all([
    ApprovalRuleRepository.findNames(organisationId, idsOf("APPROVAL_RULE")),
    auditRepo.findApiKeyNames(organisationId, idsOf("API_KEY")),
    auditRepo.findImporterNames(organisationId, idsOf("IMPORTER", "IMPORTER_TAX_NUMBER")),
    auditRepo.findLineNames(organisationId, idsOf("GOODS_LINE")),
  ]);
  const importerNames = toNames(importers);
  const names: Partial<Record<AuditEntity, Names>> = {
    APPROVAL_RULE: rules,
    API_KEY: toNames(keys),
    IMPORTER: importerNames,
    IMPORTER_TAX_NUMBER: importerNames,
    GOODS_LINE: toNames(lines),
  };

  return ({ entityType, entityId, changes }: AuditEntry) => {
    const saved = names[entityType]?.get(entityId);
    if (saved !== undefined) return saved;
    // A goods line that was removed is only left in the entry about it
    return entityType === "GOODS_LINE" ? (changeOf(changes, "description").find(isText) ?? null) : null;
  };
};

const list = async ({ query, user }: BaseType & { query: ListAuditDto }) => {
  const { organisationId } = requireUser(user);
  const { from, to, entityType, declarationId, userId, apiKeyId, cursor, limit } = query;
  const { timezone } = await OrganisationRepository.findSettings(organisationId);

  // One more than asked shows if there is another page
  const found = await auditRepo.find({
    organisationId,
    entityType,
    declarationId,
    userId,
    apiKeyId,
    cursor,
    take: limit + 1,
    ...toDayRange({ from, to, timezone }),
  });
  const entries = found.slice(0, limit);
  const last = found.length > limit ? entries.at(-1) : undefined;

  const [nameOf, references] = await Promise.all([
    findSubjects(organisationId, entries),
    findReferences(organisationId, entries),
  ]);

  return {
    entries: entries.map((entry) => ({ ...entry, entityName: nameOf(entry) })),
    references,
    nextCursor: last ? `${last.createdAt.getTime()}-${last.id}` : null,
  };
};

const filters = async ({ user }: BaseType) => {
  const { organisationId } = requireUser(user);
  const [users, apiKeys] = await Promise.all([
    auditRepo.findUserNames(organisationId),
    auditRepo.findApiKeyNames(organisationId),
  ]);

  return { users, apiKeys };
};

const AuditHistoryService = { list, filters };

export default AuditHistoryService;
