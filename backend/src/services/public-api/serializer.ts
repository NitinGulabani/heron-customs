import { getDeadlineMark } from "@/lib/datetime";
import type { PublicDeclaration, PublicDeclarationDetail } from "@/repositories/declaration";

// "0901211000" becomes "0901.21.10.00"
const formatHsCode = (code: string) => {
  return [code.slice(0, 4), ...(code.slice(4).match(/.{1,2}/g) ?? [])].join(".");
};

const toDay = (date: Date | null) => date?.toISOString().slice(0, 10) ?? null;

// What partners get. Every field is named here, so a new column is never
// published by accident. Keep it the same as the OpenAPI description.
const toPublicDeclaration = (declaration: PublicDeclaration) => ({
  id: declaration.id,
  externalReference: declaration.externalReference,
  status: declaration.status,
  importer: declaration.importer,
  port: declaration.port,
  arrivalDate: toDay(declaration.arrivalDate),
  deadlineAt: declaration.deadlineAt,
  deadlineMark: getDeadlineMark(declaration),
  fileName: declaration.fileName,
  readingStatus: declaration.readingStatus,
  exporterName: declaration.exporterName,
  invoiceNumber: declaration.invoiceNumber,
  invoiceDate: toDay(declaration.invoiceDate),
  currency: declaration.currency,
  totalValue: declaration.totalValue?.toFixed(2) ?? null,
  grossWeightKg: declaration.grossWeightKg?.toFixed(3) ?? null,
  originCountry: declaration.originCountry,
  category: declaration.category,
  rejectReason: declaration.rejectReason,
  lodgementNumber: declaration.lodgementNumber,
  lodgedAt: declaration.lodgedAt,
  holdReason: declaration.holdReason,
  heldAt: declaration.heldAt,
  clearanceReference: declaration.clearanceReference,
  clearedAt: declaration.clearedAt,
  createdAt: declaration.createdAt,
  updatedAt: declaration.updatedAt,
});

const toPublicDetail = ({ lines, ...declaration }: PublicDeclarationDetail) => ({
  ...toPublicDeclaration(declaration),
  lines: lines.map((line) => ({
    position: line.position,
    description: line.description,
    hsCode: line.hsCode && formatHsCode(line.hsCode),
    quantity: line.quantity?.toFixed() ?? null,
    netWeightKg: line.netWeightKg?.toFixed(3) ?? null,
    confirmed: line.confirmed,
  })),
});

export { toPublicDeclaration, toPublicDetail };
