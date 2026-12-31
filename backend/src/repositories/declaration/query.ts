import type { Prisma } from "@/generated/prisma/client";

const declarationListQuery = {
  id: true,
  status: true,
  readingStatus: true,
  invoiceNumber: true,
  exporterName: true,
  arrivalDate: true,
  deadlineAt: true,
  lodgedAt: true,
  createdAt: true,
  importer: { select: { id: true, name: true } },
  port: { select: { id: true, name: true } },
} satisfies Prisma.DeclarationSelect;

// What an approval rule can look at
const rulePreviewQuery = {
  id: true,
  status: true,
  originCountry: true,
  grossWeightKg: true,
  importer: { select: { id: true, name: true } },
  lines: { select: { hsCode: true } },
} satisfies Prisma.DeclarationSelect;

const declarationDetailQuery = {
  ...declarationListQuery,
  version: true,
  externalReference: true,
  fileName: true,
  readingError: true,
  invoiceDate: true,
  currency: true,
  totalValue: true,
  grossWeightKg: true,
  grossWeightUnit: true,
  originCountry: true,
  category: true,
  confidence: true,
  editedFields: true,
  submittedAt: true,
  submittedBy: { select: { id: true, name: true } },
  baseCurrency: true,
  exchangeRate: true,
  baseValue: true,
  ruleName: true,
  requiredApprovals: true,
  approverGroup: true,
  priority: true,
  reviewRound: true,
  rejectReason: true,
  lodgementNumber: true,
  heldAt: true,
  holdReason: true,
  clearanceReference: true,
  clearedAt: true,
  importer: { select: { id: true, name: true, country: true } },
  port: { select: { id: true, name: true, timezone: true, cutOffTime: true } },
  lines: {
    select: {
      id: true,
      position: true,
      description: true,
      hsCode: true,
      quantity: true,
      netWeightKg: true,
      confirmed: true,
      confidence: true,
    },
    orderBy: { position: "asc" },
  },
  reviews: {
    select: {
      id: true,
      round: true,
      decision: true,
      comment: true,
      decidedAt: true,
      user: { select: { id: true, name: true, role: true } },
    },
    orderBy: [{ round: "asc" }, { id: "asc" }],
  },
} satisfies Prisma.DeclarationSelect;

// For partners. The service decides how each value looks.
const publicDeclarationQuery = {
  id: true,
  externalReference: true,
  status: true,
  importer: { select: { id: true, name: true } },
  port: { select: { id: true, name: true } },
  arrivalDate: true,
  deadlineAt: true,
  fileName: true,
  readingStatus: true,
  exporterName: true,
  invoiceNumber: true,
  invoiceDate: true,
  currency: true,
  totalValue: true,
  grossWeightKg: true,
  originCountry: true,
  category: true,
  rejectReason: true,
  lodgementNumber: true,
  lodgedAt: true,
  holdReason: true,
  heldAt: true,
  clearanceReference: true,
  clearedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.DeclarationSelect;

const publicDetailQuery = {
  ...publicDeclarationQuery,
  lines: {
    select: {
      position: true,
      description: true,
      hsCode: true,
      quantity: true,
      netWeightKg: true,
      confirmed: true,
    },
    orderBy: { position: "asc" },
  },
} satisfies Prisma.DeclarationSelect;

export {
  declarationListQuery,
  declarationDetailQuery,
  publicDeclarationQuery,
  publicDetailQuery,
  rulePreviewQuery,
};
