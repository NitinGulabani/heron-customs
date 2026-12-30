import { ApproverGroup, RuleField, RuleOperator, RuleOutcome } from "@/enums/approval-rule";
import { formatCountryCode, titleCase } from "@/lib/formatter";
import { ApprovalRuleType, RuleConditionType, RuleValue } from "@/types/approval-rule";

const FIELD_LABELS: Record<RuleField, string> = {
  [RuleField.VALUE]: "Value",
  [RuleField.ORIGIN_COUNTRY]: "Country of origin",
  [RuleField.TARIFF_CHAPTER]: "Tariff chapter",
  [RuleField.GROSS_WEIGHT]: "Gross weight",
  [RuleField.IMPORTER]: "Importer",
};

const OPERATOR_LABELS: Record<RuleOperator, string> = {
  [RuleOperator.EQUALS]: "equals",
  [RuleOperator.NOT_EQUALS]: "does not equal",
  [RuleOperator.GREATER_THAN]: "is greater than",
  [RuleOperator.LESS_THAN]: "is less than",
  [RuleOperator.ONE_OF]: "is one of",
};

const GROUP_LABELS: Record<ApproverGroup, string> = {
  [ApproverGroup.ALL_BROKERS]: "all Brokers",
  [ApproverGroup.ALL_ADMINS]: "all Admins",
  [ApproverGroup.NAMED_USERS]: "named users",
};

/** What is needed to show ids and amounts as people know them. */
type RuleNames = {
  baseCurrency: string;
  importers: Map<number, string>;
  people: Map<number, string>;
};

const describeValue = (field: RuleField, value: RuleValue, names: RuleNames) => {
  switch (field) {
    case RuleField.VALUE:
      return `${names.baseCurrency} ${value}`;
    case RuleField.GROSS_WEIGHT:
      return `${value} kg`;
    case RuleField.ORIGIN_COUNTRY:
      return formatCountryCode(String(value));
    case RuleField.IMPORTER:
      return names.importers.get(Number(value)) ?? `Importer ${value}`;
    default:
      return String(value);
  }
};

const describeCondition = ({ field, operator, value }: RuleConditionType, names: RuleNames) => {
  const values = [value].flat().map((item) => describeValue(field, item, names));
  return `${FIELD_LABELS[field]} ${OPERATOR_LABELS[operator]} ${values.join(", ")}`;
};

const describePeople = (ids: number[], names: RuleNames) =>
  ids.map((id) => names.people.get(id) ?? `User ${id} (not active)`).join(", ");

const describeOutcome = (rule: ApprovalRuleType, names: RuleNames) => {
  if (rule.outcome === RuleOutcome.AUTO_REJECT) return `Reject: ${rule.rejectReason}`;

  const count = rule.requiredApprovals ?? 1;
  const from =
    rule.approverGroup === ApproverGroup.NAMED_USERS
      ? describePeople(rule.approverUserIds ?? [], names)
      : GROUP_LABELS[rule.approverGroup ?? ApproverGroup.ALL_BROKERS];

  return `${count} ${count === 1 ? "approval" : "approvals"} from ${from}`;
};

/** One side of a change in the history. */
const describeChange = (field: string, value: unknown, names: RuleNames): string => {
  if (value === null || value === undefined) return "nothing";
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (field === "conditions" && Array.isArray(value)) {
    return value.map((condition: RuleConditionType) => describeCondition(condition, names)).join("; ");
  }
  if (field === "approverUserIds" && Array.isArray(value)) return describePeople(value, names);
  if (["outcome", "approverGroup", "priority"].includes(field)) return titleCase(String(value));
  return String(value);
};

export {
  FIELD_LABELS,
  GROUP_LABELS,
  OPERATOR_LABELS,
  describeChange,
  describeCondition,
  describeOutcome,
};
export type { RuleNames };
