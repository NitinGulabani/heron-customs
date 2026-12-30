import { compare } from "@/lib/invoice/decimal";
import type { ConditionDto } from "@/schemas/approval-rule";

type RuleFacts = {
  baseValue: string;
  grossWeightKg: string;
  originCountry: string;
  importerId: number;
  hsCodes: string[];
};

type RuleConditions = {
  matchType: "AND" | "OR";
  conditions: ConditionDto[];
};

type Fact = string | number;

// Money, weights and chapters are numbers, so "1000" equals "1000.00"
const isSame = (a: Fact, b: Fact) => {
  const isDecimal = [a, b].every((value) => /^\d+(\.\d+)?$/.test(String(value)));
  return isDecimal ? compare(String(a), String(b)) === 0 : a === b;
};

// A chapter condition looks at every goods line. The other fields have one value.
const factsFor = (field: ConditionDto["field"], facts: RuleFacts): Fact[] => {
  switch (field) {
    case "VALUE":
      return [facts.baseValue];
    case "GROSS_WEIGHT":
      return [facts.grossWeightKg];
    case "ORIGIN_COUNTRY":
      return [facts.originCountry];
    case "IMPORTER":
      return [facts.importerId];
    case "TARIFF_CHAPTER":
      return facts.hsCodes.map((code) => code.slice(0, 2));
  }
};

const matchesCondition = ({ field, operator, value }: ConditionDto, facts: RuleFacts) => {
  const found = factsFor(field, facts);
  const wanted: Fact[] = Array.isArray(value) ? value : [value];
  const isListed = found.some((fact) => wanted.some((item) => isSame(fact, item)));

  switch (operator) {
    case "EQUALS":
    case "ONE_OF":
      return isListed;
    // The exact opposite of "equals": no goods line has that chapter
    case "NOT_EQUALS":
      return !isListed;
    case "GREATER_THAN":
      return found.some((fact) => compare(String(fact), String(wanted[0])) > 0);
    case "LESS_THAN":
      return found.some((fact) => compare(String(fact), String(wanted[0])) < 0);
  }
};

const matchesRule = ({ matchType, conditions }: RuleConditions, facts: RuleFacts) => {
  const matches = (condition: ConditionDto) => matchesCondition(condition, facts);

  // A rule without conditions must not decide for every declaration
  if (!conditions.length) return false;
  return matchType === "AND" ? conditions.every(matches) : conditions.some(matches);
};

export { matchesRule };
export type { RuleFacts };
