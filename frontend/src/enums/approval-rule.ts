enum MatchType {
  AND = "AND",
  OR = "OR",
}

enum RuleOutcome {
  REQUIRE_APPROVALS = "REQUIRE_APPROVALS",
  AUTO_REJECT = "AUTO_REJECT",
}

enum ApproverGroup {
  ALL_BROKERS = "ALL_BROKERS",
  ALL_ADMINS = "ALL_ADMINS",
  NAMED_USERS = "NAMED_USERS",
}

enum Priority {
  LOW = "LOW",
  NORMAL = "NORMAL",
  HIGH = "HIGH",
  URGENT = "URGENT",
}

enum RuleField {
  VALUE = "VALUE",
  ORIGIN_COUNTRY = "ORIGIN_COUNTRY",
  TARIFF_CHAPTER = "TARIFF_CHAPTER",
  GROSS_WEIGHT = "GROSS_WEIGHT",
  IMPORTER = "IMPORTER",
}

enum RuleOperator {
  EQUALS = "EQUALS",
  NOT_EQUALS = "NOT_EQUALS",
  GREATER_THAN = "GREATER_THAN",
  LESS_THAN = "LESS_THAN",
  ONE_OF = "ONE_OF",
}

export { MatchType, RuleOutcome, ApproverGroup, Priority, RuleField, RuleOperator };
