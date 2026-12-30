import { ApproverGroup, Priority } from "@/enums/approval-rule";
import {
  DeadlineMark,
  DeclarationStatus,
  Decision,
  GoodsCategory,
  ReadingStatus,
} from "@/enums/declaration";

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
  /** Whether it is close to its deadline, or was not lodged in time. */
  mark: DeadlineMark | null;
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

type ReviewType = {
  id: number;
  round: number;
  decision: Decision;
  comment: string | null;
  decidedAt: string | null;
  user: NamedType & { role: string };
};

type StatusHistoryType = {
  id: number;
  action: string;
  /** Only when the step changed the state. */
  status: DeclarationStatus | null;
  comment: string | null;
  /** The lodgement number or the clearance reference. */
  reference: string | null;
  /** Who took over, when an approval was reassigned. */
  approver: string | null;
  userName: string | null;
  createdAt: string;
};

type DeclarationDetailType = Omit<DeclarationType, "importer" | "port"> & {
  version: number;
  /** What a partner system calls it. */
  externalReference: string | null;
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

  submittedAt: string | null;
  submittedBy: NamedType | null;
  baseCurrency: string | null;
  exchangeRate: string | null;
  baseValue: string | null;
  ruleName: string | null;
  requiredApprovals: number | null;
  approverGroup: ApproverGroup | null;
  priority: Priority | null;
  reviewRound: number;
  rejectReason: string | null;

  lodgementNumber: string | null;
  heldAt: string | null;
  holdReason: string | null;
  clearanceReference: string | null;
  clearedAt: string | null;

  reviews: ReviewType[];
  history: StatusHistoryType[];
};

type DeclarationFilters = {
  status: DeclarationStatus | null;
  brokerId: number | null;
  importerId: number | null;
  portId: number | null;
  arrivalFrom: Date | null;
  arrivalTo: Date | null;
  /** The field and the direction, such as "deadlineAt.asc". */
  sort: string;
};

export type {
  ConfidenceType,
  DeclarationType,
  DeclarationDetailType,
  DeclarationFilters,
  GoodsLineType,
  ReviewType,
  StatusHistoryType,
};
