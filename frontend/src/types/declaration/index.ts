import { DeclarationStatus, GoodsCategory, ReadingStatus } from "@/enums/declaration";

type NamedType = {
  id: number;
  name: string;
};

type DeclarationType = {
  id: number;
  status: DeclarationStatus;
  readingStatus: ReadingStatus;
  invoiceNumber: string | null;
  exporterName: string | null;
  arrivalDate: string;
  deadlineAt: string;
  lodgedAt: string | null;
  createdAt: string;
  importer: NamedType;
  port: NamedType;
};

/** How sure the reader was of each value, from 0 to 1. */
type ConfidenceType = Record<string, number>;

type GoodsLineType = {
  id: number;
  position: number;
  description: string;
  hsCode: string | null;
  quantity: string | null;
  netWeightKg: string | null;
  confirmed: boolean;
  confidence: ConfidenceType | null;
};

type DeclarationDetailType = Omit<DeclarationType, "importer" | "port"> & {
  version: number;
  fileName: string;
  readingError: string | null;
  invoiceDate: string | null;
  currency: string | null;
  totalValue: string | null;
  grossWeightKg: string | null;
  grossWeightUnit: string | null;
  originCountry: string | null;
  category: GoodsCategory | null;
  confidence: ConfidenceType | null;
  editedFields: string[] | null;
  importer: NamedType & { country: string };
  port: NamedType & { timezone: string; cutOffTime: string };
  lines: GoodsLineType[];
};

export type { ConfidenceType, DeclarationType, DeclarationDetailType, GoodsLineType };
