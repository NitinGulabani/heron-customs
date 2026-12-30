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
} satisfies Prisma.DeclarationSelect;

export { declarationListQuery, declarationDetailQuery };
