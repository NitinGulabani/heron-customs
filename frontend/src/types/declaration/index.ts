import { DeclarationStatus, ReadingStatus } from "@/enums/declaration";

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

type GoodsLineType = {
  id: number;
  position: number;
  description: string;
  hsCode: string | null;
  quantity: string | null;
  netWeightKg: string | null;
  confirmed: boolean;
};

type DeclarationDetailType = Omit<DeclarationType, "importer" | "port"> & {
  fileName: string;
  readingError: string | null;
  invoiceDate: string | null;
  currency: string | null;
  totalValue: string | null;
  grossWeightKg: string | null;
  originCountry: string | null;
  category: string | null;
  importer: NamedType & { country: string };
  port: NamedType & { timezone: string; cutOffTime: string };
  lines: GoodsLineType[];
};

export type { DeclarationType, DeclarationDetailType, GoodsLineType };
