import {
  ApproverGroup,
  MatchType,
  Priority,
  RuleField,
  RuleOperator,
  RuleOutcome,
} from "@/enums/approval-rule";
import { DeclarationStatus } from "@/enums/declaration";

/** A saved declaration that a draft rule would match, with what rules look at. */
type RuleMatchType = {
  id: number;
  status: DeclarationStatus;
  importer: { id: number; name: string };
  originCountry: string | null;
  baseValue: string | null;
  grossWeightKg: string | null;
  chapters: string[];
};

type RulePreviewType = {
  total: number;
  baseCurrency: string;
  /** Only the newest ones. */
  declarations: RuleMatchType[];
};

type RuleValue = string | number;

type RuleConditionType = {
  field: RuleField;
  operator: RuleOperator;
  value: RuleValue | RuleValue[];
};

type ApprovalRuleType = {
  id: number;
  name: string;
  position: number;
  isActive: boolean;
  matchType: MatchType;
  conditions: RuleConditionType[];
  outcome: RuleOutcome;
  requiredApprovals: number | null;
  approverGroup: ApproverGroup | null;
  approverUserIds: number[] | null;
  priority: Priority | null;
  rejectReason: string | null;
};

type ApproverType = {
  id: number;
  name: string;
  role: string;
};

type RuleHistoryType = {
  id: number;
  ruleId: number;
  ruleName: string;
  action: string;
  /** What each changed field was before and after. */
  changes: Record<string, [unknown, unknown]> | null;
  createdAt: string;
  user: { id: number; name: string } | null;
};

export type {
  ApprovalRuleType,
  ApproverType,
  RuleConditionType,
  RuleHistoryType,
  RuleMatchType,
  RulePreviewType,
  RuleValue,
};
