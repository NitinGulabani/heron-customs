import { AuditEntity } from "@/enums/audit";

const ENTITY_LABELS: Record<AuditEntity, string> = {
  [AuditEntity.DECLARATION]: "Declaration",
  [AuditEntity.GOODS_LINE]: "Goods line",
  [AuditEntity.APPROVAL_RULE]: "Approval rule",
  [AuditEntity.API_KEY]: "API key",
  [AuditEntity.IMPORTER]: "Importer",
  [AuditEntity.IMPORTER_TAX_NUMBER]: "Importer tax number",
};

const FIELD_LABELS: Record<string, string> = {
  status: "State",
  hsCode: "HS code",
  netWeightKg: "Net weight (kg)",
  grossWeightKg: "Gross weight (kg)",
  grossWeightUnit: "Weight unit on the invoice",
  baseValue: "Value in base currency",
  originCountry: "Country of origin",
  importerId: "Importer",
  portId: "Port",
  deadlineAt: "Deadline",
  ruleName: "Approval rule",
  revokedAt: "Revoked",
  lines: "Goods lines",
  isActive: "Active",
  matchType: "Conditions combined with",
  requiredApprovals: "Approvals needed",
  approverGroup: "Approvers",
  approverUserIds: "Named users",
};

export { ENTITY_LABELS, FIELD_LABELS };
