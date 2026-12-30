import type { Prisma } from "@/generated/prisma/client";
import { Declaration, Export } from "@/models";
import type { Viewer } from "@/types/auth";

const UNFINISHED: Prisma.ExportWhereInput = { status: { in: ["PENDING", "PROCESSING"] } };

const exportSelectQuery = {
  id: true,
  filters: true,
  status: true,
  rowCount: true,
  createdAt: true,
  completedAt: true,
} satisfies Prisma.ExportSelect;

// An export belongs to one person, and only while they have the same role
const ownedBy = ({ id, organisationId, role }: Viewer) => ({ userId: id, organisationId, role });

const createExport = async (data: Prisma.ExportUncheckedCreateInput) => {
  return Export.create({ data, select: exportSelectQuery });
};

const findOwnExports = async (owner: Viewer, take: number) => {
  return Export.findMany({
    where: ownedBy(owner),
    select: exportSelectQuery,
    orderBy: { id: "desc" },
    take,
  });
};

const findOwnExport = async (id: number, owner: Viewer) => {
  return Export.findFirst({
    where: { ...ownedBy(owner), id },
    select: { status: true, fileKey: true, createdAt: true },
  });
};

const countUnfinished = async (owner: Viewer) => {
  return Export.count({ where: { ...ownedBy(owner), ...UNFINISHED } });
};

const findUnfinished = async (take: number) => {
  return Export.findMany({
    where: UNFINISHED,
    select: { id: true },
    orderBy: { id: "asc" },
    take,
  });
};

const findToBuild = async (id: number) => {
  return Export.findFirst({
    where: { ...UNFINISHED, id },
    include: { user: true, organisation: { select: { timezone: true } } },
  });
};

// Changes nothing when the export is already finished
const updateUnfinished = async (id: number, data: Prisma.ExportUpdateManyMutationInput) => {
  await Export.updateMany({ where: { ...UNFINISHED, id }, data });
};

// Everything that a user sees on the declaration, but never a tax number
const exportRowQuery = {
  id: true,
  status: true,
  importer: { select: { name: true } },
  port: { select: { name: true } },
  arrivalDate: true,
  deadlineAt: true,
  createdAt: true,
  externalReference: true,
  exporterName: true,
  invoiceNumber: true,
  invoiceDate: true,
  currency: true,
  totalValue: true,
  baseCurrency: true,
  baseValue: true,
  grossWeightKg: true,
  originCountry: true,
  category: true,
  submittedAt: true,
  priority: true,
  ruleName: true,
  rejectReason: true,
  lodgementNumber: true,
  lodgedAt: true,
  holdReason: true,
  heldAt: true,
  clearanceReference: true,
  clearedAt: true,
} satisfies Prisma.DeclarationSelect;

type ExportRow = Prisma.DeclarationGetPayload<{ select: typeof exportRowQuery }>;

type BatchParams = { condition: Prisma.DeclarationWhereInput; beforeId?: number; take: number };

// Newest first. Going on from the last id is as fast at the end as at the
// start, and never repeats or skips one when others are added.
const findBatch = async ({ condition, beforeId, take }: BatchParams): Promise<ExportRow[]> => {
  return Declaration.findMany({
    where: { AND: [condition, { id: { lt: beforeId } }] },
    select: exportRowQuery,
    orderBy: { id: "desc" },
    take,
  });
};

const ExportRepository = {
  create: createExport,
  findOwn: findOwnExports,
  findOwnById: findOwnExport,
  countUnfinished,
  findUnfinished,
  findToBuild,
  updateUnfinished,
  findBatch,
};

export default ExportRepository;
export type { ExportRow };
