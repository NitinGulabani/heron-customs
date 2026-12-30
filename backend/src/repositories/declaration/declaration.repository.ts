import type { Prisma } from "@/generated/prisma/client";
import { QueryType } from "@/enums/database";
import { find, findById } from "@/providers/database";
import { AuditLog, Declaration } from "@/models";
import type { ListDeclarationsDto } from "@/schemas/declaration";
import { PageResult } from "@/types/user";
import { declarationDetailQuery, declarationListQuery } from "./query";
import { DeadlineGroupParams, DeclarationDetail, DeclarationListItem } from "./type";

// `condition` must come from visibleDeclarations(user)
type VisibleCondition = { condition: Prisma.DeclarationWhereInput };

type ListParams = Pick<ListDeclarationsDto, "page" | "limit" | "sortKey" | "sortOrder">;

const createDeclaration = async (data: Prisma.DeclarationUncheckedCreateInput) => {
  return Declaration.create({ data, select: { id: true } });
};

const findDeclarations = async ({
  condition,
  page,
  limit,
  sortKey,
  sortOrder,
}: VisibleCondition & ListParams) => {
  return find({
    model: Declaration,
    condition,
    query: { page, limit },
    select: declarationListQuery,
    // The id keeps the order, and so the pages, the same when values are equal
    sort: [
      sortKey === "importer" || sortKey === "port"
        ? { [sortKey]: { name: sortOrder } }
        : { [sortKey]: sortOrder },
      { id: sortOrder },
    ],
    type: QueryType.MULTIPLE,
  }) as Promise<PageResult<DeclarationListItem>>;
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

const updateDeadlines = async ({
  organisationId,
  portId,
  arrivalDate,
  deadlineAt,
}: DeadlineGroupParams) => {
  return Declaration.updateMany({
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
  findStatusHistory,
  findDeadlineGroups,
  updateDeadlines,
};

export default DeclarationRepository;
