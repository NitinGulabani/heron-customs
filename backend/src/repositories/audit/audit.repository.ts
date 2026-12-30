import type { AuditEntity, Prisma } from "@/generated/prisma/client";
import type { DayRange } from "@/lib/datetime";
import { ApiKey, AuditLog, GoodsLine, Importer, Port, User } from "@/models";

const auditSelectQuery = {
  id: true,
  entityType: true,
  entityId: true,
  declarationId: true,
  action: true,
  changes: true,
  createdAt: true,
  user: { select: { id: true, name: true } },
  apiKey: { select: { id: true, name: true, prefix: true } },
} satisfies Prisma.AuditLogSelect;

type AuditEntry = Prisma.AuditLogGetPayload<{ select: typeof auditSelectQuery }>;

type FindParams = DayRange & {
  organisationId: number;
  entityType?: AuditEntity;
  declarationId?: number;
  userId?: number;
  apiKeyId?: number;
  cursor?: { createdAt: Date; id: number };
  take: number;
};

// Newest first, from a cursor. Counting more than a million entries for page
// numbers, or skipping them for the last pages, would be slow.
const findEntries = async ({ organisationId, start, end, cursor, take, ...filters }: FindParams) => {
  return AuditLog.findMany({
    where: {
      AND: [
        { organisationId, ...filters, createdAt: { gte: start, lt: end } },
        cursor
          ? {
              createdAt: { lte: cursor.createdAt },
              OR: [{ createdAt: { lt: cursor.createdAt } }, { id: { lt: cursor.id } }],
            }
          : {},
      ],
    },
    select: auditSelectQuery,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take,
  });
};

const nameQuery = { id: true, name: true } as const;

const findImporterNames = async (organisationId: number, ids: number[]) => {
  return Importer.findMany({ where: { organisationId, id: { in: ids } }, select: nameQuery });
};

const findPortNames = async (organisationId: number, ids: number[]) => {
  return Port.findMany({ where: { organisationId, id: { in: ids } }, select: nameQuery });
};

const findUserNames = async (organisationId: number, ids?: number[]) => {
  return User.findMany({
    where: { organisationId, id: ids && { in: ids } },
    select: nameQuery,
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
};

const findApiKeyNames = async (organisationId: number, ids?: number[]) => {
  return ApiKey.findMany({
    where: { organisationId, id: ids && { in: ids } },
    select: nameQuery,
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
};

const findLineNames = async (organisationId: number, ids: number[]) => {
  const lines = await GoodsLine.findMany({
    where: { organisationId, id: { in: ids } },
    select: { id: true, description: true },
  });
  return lines.map(({ id, description }) => ({ id, name: description }));
};

const AuditRepository = {
  find: findEntries,
  findImporterNames,
  findPortNames,
  findUserNames,
  findApiKeyNames,
  findLineNames,
};

export default AuditRepository;
export type { AuditEntry };
