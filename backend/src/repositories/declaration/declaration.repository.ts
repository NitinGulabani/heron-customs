import type { DeclarationStatus, Prisma } from "@/generated/prisma/client";
import { findById, getTransaction } from "@/providers/database";
import { AuditLog, Declaration, Importer, Port } from "@/models";
import type { ListDeclarationsDto } from "@/schemas/declaration";
import {
  declarationDetailQuery,
  declarationListQuery,
  publicDeclarationQuery,
  publicDetailQuery,
  rulePreviewQuery,
} from "./query";
import { DeadlineGroupParams, DeclarationDetail } from "./type";

// `condition` must come from visibleDeclarations(user)
type VisibleCondition = { condition: Prisma.DeclarationWhereInput };

type ListParams = Pick<ListDeclarationsDto, "page" | "limit" | "sortKey" | "sortOrder">;

const createDeclaration = async (data: Prisma.DeclarationUncheckedCreateInput) => {
  return Declaration.create({ data, select: { id: true } });
};

type PageOfIds = { ids: number[]; total: number; page: number };

// A page after the last one gives the last one
const limitPage = (page: number, limit: number, total: number) => {
  return Math.min(page, Math.max(Math.ceil(total / limit), 1));
};

const findPageByColumn = async (
  { condition, page: wanted, limit, sortKey, sortOrder }: VisibleCondition & ListParams,
): Promise<PageOfIds> => {
  const total = await Declaration.count({ where: condition });
  const page = limitPage(wanted, limit, total);

  const rows = await Declaration.findMany({
    where: condition,
    select: { id: true },
    // The date and id keep the order, and so the pages, the same when states are equal
    orderBy: [
      { [sortKey]: sortOrder },
      ...(sortKey === "status" ? [{ createdAt: sortOrder }] : []),
      { id: sortOrder },
    ],
    skip: (page - 1) * limit,
    take: limit,
  });
  return { ids: rows.map(({ id }) => id), total, page };
};

// Sorting by the name of another table would sort every declaration for each
// page. Instead, this counts the declarations of each importer or port, and
// reads only from the ones that are on the page.
const findPageByName = async (
  { condition, page: wanted, limit, sortOrder }: VisibleCondition & ListParams,
  field: "importerId" | "portId",
): Promise<PageOfIds> => {
  const groups = await Declaration.groupBy({ by: [field], where: condition, _count: true });
  const counts = new Map(groups.map((group) => [group[field], group._count]));
  const total = groups.reduce((sum, { _count }) => sum + _count, 0);
  const page = limitPage(wanted, limit, total);

  // The database sorts the names, so that they follow its language rules
  const options = {
    where: { id: { in: [...counts.keys()] } },
    select: { id: true },
    orderBy: [{ name: sortOrder }, { id: sortOrder }],
  };
  const owners = await (field === "importerId" ? Importer.findMany(options) : Port.findMany(options));

  const ids: number[] = [];
  let skip = (page - 1) * limit;
  for (const { id: ownerId } of owners) {
    const count = counts.get(ownerId) ?? 0;
    if (skip >= count) {
      skip -= count;
      continue;
    }

    const rows = await Declaration.findMany({
      where: { AND: [condition, { [field]: ownerId }] },
      select: { id: true },
      orderBy: [{ createdAt: sortOrder }, { id: sortOrder }],
      skip,
      take: limit - ids.length,
    });
    ids.push(...rows.map(({ id }) => id));
    skip = 0;
    if (ids.length >= limit) break;
  }
  return { ids, total, page };
};

// Finds the ids first, because an index can often answer that alone. Reading
// whole rows only to skip them would make the last pages slow.
const findDeclarations = async (params: VisibleCondition & ListParams) => {
  const { condition, limit, sortKey } = params;
  const { ids, total, page } =
    sortKey === "importer" || sortKey === "port"
      ? await findPageByName(params, sortKey === "importer" ? "importerId" : "portId")
      : await findPageByColumn(params);

  const rows = await Declaration.findMany({
    where: { AND: [condition, { id: { in: ids } }] },
    select: declarationListQuery,
  });
  const byId = new Map(rows.map((row) => [row.id, row]));

  return { data: ids.flatMap((id) => byId.get(id) ?? []), total, page, limit };
};

const findDeclarationById = async ({ id, condition }: VisibleCondition & { id: number }) => {
  return findById<DeclarationDetail | null>({
    model: Declaration,
    id,
    condition,
    select: declarationDetailQuery,
  });
};

const findDeclarationFile = async ({ id, condition }: VisibleCondition & { id: number }) => {
  return Declaration.findFirst({
    where: { AND: [condition, { id }] },
    select: { fileKey: true, fileName: true },
  });
};

type PublicPageParams = VisibleCondition & {
  status?: DeclarationStatus;
  changedSince?: Date;
  afterId?: number;
  take: number;
};

// The ids come first, because an index alone can answer that. Reading whole
// rows to find the page would be slow in an organisation with many.
const findPublicPage = async (params: PublicPageParams) => {
  const { condition, status, changedSince, afterId, take } = params;
  const page = await Declaration.findMany({
    where: { AND: [condition, { status, updatedAt: { gte: changedSince }, id: { gt: afterId } }] },
    select: { id: true },
    orderBy: { id: "asc" },
    take,
  });

  return Declaration.findMany({
    where: { AND: [condition, { id: { in: page.map(({ id }) => id) } }] },
    select: publicDeclarationQuery,
    orderBy: { id: "asc" },
  });
};

const findPublicById = async ({ id, condition }: VisibleCondition & { id: number }) => {
  return Declaration.findFirst({
    where: { AND: [condition, { id }] },
    select: publicDetailQuery,
  });
};

const findForPreview = async ({ ids, condition }: VisibleCondition & { ids: number[] }) => {
  return Declaration.findMany({
    where: { AND: [condition, { id: { in: ids } }] },
    select: rulePreviewQuery,
  });
};

// What a webhook event says about a declaration
const findPublicSummary = async ({ id, organisationId }: { id: number; organisationId: number }) => {
  return Declaration.findFirstOrThrow({
    where: { id, organisationId },
    select: publicDeclarationQuery,
  });
};

const STATUS_ACTIONS = [
  "created",
  "submitted",
  "auto_rejected",
  "approved",
  "returned",
  "rejected",
  "reassigned",
  "lodged",
  "held",
  "cleared",
];

// The steps of the workflow only. The full audit history is for Admins.
const findStatusHistory = async (organisationId: number, declarationId: number) => {
  return AuditLog.findMany({
    where: {
      organisationId,
      declarationId,
      entityType: "DECLARATION",
      action: { in: STATUS_ACTIONS },
    },
    select: {
      id: true,
      action: true,
      changes: true,
      createdAt: true,
      user: { select: { name: true } },
      apiKey: { select: { name: true } },
    },
    orderBy: { id: "asc" },
  });
};

// Unlodged declarations with the same port and arrival date share a deadline
const findDeadlineGroups = async (organisationId: number, portId?: number) => {
  return Declaration.groupBy({
    by: ["portId", "arrivalDate"],
    where: { organisationId, portId, lodgedAt: null },
  });
};

// Can change thousands at once, so the database writes the audit entries too
const updateDeadlines = async ({
  organisationId,
  userId,
  portId,
  arrivalDate,
  deadlineAt,
}: DeadlineGroupParams) => {
  const client = getTransaction();
  if (!client) throw new Error("updateDeadlines must be called in a transaction");

  const changed = await client.$executeRaw`
    INSERT INTO audit_logs
      (organisation_id, entity_type, entity_id, declaration_id, action, changes, user_id, created_at)
    SELECT organisation_id, 'DECLARATION', id, id, 'deadline_changed',
      JSON_OBJECT('deadlineAt', JSON_ARRAY(
        DATE_FORMAT(deadline_at, '%Y-%m-%dT%H:%i:%s.000Z'), ${deadlineAt.toISOString()}
      )),
      ${userId ?? null}, ${new Date()}
    FROM declarations
    WHERE organisation_id = ${organisationId} AND port_id = ${portId}
      AND arrival_date = ${arrivalDate} AND lodged_at IS NULL AND deadline_at <> ${deadlineAt}`;
  if (!changed) return;

  await Declaration.updateMany({
    where: {
      organisationId,
      portId,
      arrivalDate,
      lodgedAt: null,
      deadlineAt: { not: deadlineAt },
    },
    data: { deadlineAt, version: { increment: 1 } },
  });
};

const DeclarationRepository = {
  create: createDeclaration,
  find: findDeclarations,
  findById: findDeclarationById,
  findFile: findDeclarationFile,
  findPublicPage,
  findPublicById,
  findPublicSummary,
  findForPreview,
  findStatusHistory,
  findDeadlineGroups,
  updateDeadlines,
};

export default DeclarationRepository;
