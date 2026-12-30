import {
  ApproverGroup,
  MatchType,
  Priority,
  RuleField,
  RuleOperator,
  RuleOutcome,
} from "@/enums/approval-rule";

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

export type { ApprovalRuleType, ApproverType, RuleConditionType, RuleHistoryType, RuleValue };
