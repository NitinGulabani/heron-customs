import { z } from "zod";
import { ApproverGroup, MatchType, Priority } from "@/generated/prisma/enums";
import approvalRuleMessages from "@/messages/approval-rule";
import { countrySchema, paginationSchema } from "@/schemas/shared";

const { condition: conditionMessages } = approvalRuleMessages;

const valueSchema = z
  .string()
  .trim()
  .regex(/^\d{1,16}(\.\d{1,2})?$/, conditionMessages.value);

const weightSchema = z
  .string()
  .trim()
  .regex(/^\d{1,11}(\.\d{1,3})?$/, conditionMessages.weight);

const chapterSchema = z
  .string()
  .trim()
  .regex(/^(0[1-9]|[1-9]\d)$/, conditionMessages.chapter);

const importerSchema = z.number(conditionMessages.importer).int().min(1);

const listOf = <T extends z.ZodType>(item: T) => {
  return z.array(item).min(1, conditionMessages.list).max(200);
};

const SAME = ["EQUALS", "NOT_EQUALS"] as const;
const ORDERED = [...SAME, "GREATER_THAN", "LESS_THAN"] as const;

// Greater and less than only make sense for numbers
const numberCondition = <F extends string, T extends z.ZodType>(field: F, value: T) => [
  z.object({ field: z.literal(field), operator: z.enum(ORDERED), value }).strict(),
  z.object({ field: z.literal(field), operator: z.literal("ONE_OF"), value: listOf(value) }).strict(),
] as const;

const choiceCondition = <F extends string, T extends z.ZodType>(field: F, value: T) => [
  z.object({ field: z.literal(field), operator: z.enum(SAME), value }).strict(),
  z.object({ field: z.literal(field), operator: z.literal("ONE_OF"), value: listOf(value) }).strict(),
] as const;

const conditionSchema = z.discriminatedUnion("field", [
  z.discriminatedUnion("operator", numberCondition("VALUE", valueSchema)),
  z.discriminatedUnion("operator", numberCondition("GROSS_WEIGHT", weightSchema)),
  z.discriminatedUnion("operator", numberCondition("TARIFF_CHAPTER", chapterSchema)),
  z.discriminatedUnion("operator", choiceCondition("ORIGIN_COUNTRY", countrySchema)),
  z.discriminatedUnion("operator", choiceCondition("IMPORTER", importerSchema)),
]);

const conditionsSchema = z
  .array(conditionSchema)
  .min(1, conditionMessages.needed)
  .max(20, conditionMessages.tooMany);

const shared = {
  name: z.string().trim().min(2, "Name is required").max(255),
  isActive: z.boolean(),
  matchType: z.enum(MatchType),
  conditions: conditionsSchema,
};

const ruleSchema = z.discriminatedUnion("outcome", [
  z
    .object({
      ...shared,
      outcome: z.literal("REQUIRE_APPROVALS"),
      requiredApprovals: z.number().int().min(1).max(3),
      approverGroup: z.enum(ApproverGroup),
      approverUserIds: z.array(z.number().int().min(1)).max(100).default([]),
      priority: z.enum(Priority),
    })
    .strict()
    .superRefine(({ approverGroup, approverUserIds, requiredApprovals }, context) => {
      if (approverGroup !== "NAMED_USERS") return;

      if (new Set(approverUserIds).size < requiredApprovals) {
        context.addIssue({
          code: "custom",
          path: ["approverUserIds"],
          message: approvalRuleMessages.fewUsers,
        });
      }
    }),
  z
    .object({
      ...shared,
      outcome: z.literal("AUTO_REJECT"),
      rejectReason: z.string().trim().min(1, approvalRuleMessages.reasonNeeded).max(1000),
    })
    .strict(),
]);

// Only what decides the match, so a draft needs no name or outcome yet
const previewSchema = z
  .object({ matchType: shared.matchType, conditions: shared.conditions })
  .strict();

const statusSchema = z.object({ isActive: z.boolean() }).strict();

const reorderSchema = z.object({ ids: z.array(z.number().int().min(1)).min(1).max(1000) }).strict();

const historySchema = paginationSchema;

export {
  conditionsSchema,
  ruleSchema,
  previewSchema,
  statusSchema,
  reorderSchema,
  historySchema,
};
export type { conditionSchema };
