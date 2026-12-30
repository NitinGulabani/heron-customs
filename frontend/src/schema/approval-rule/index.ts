import { z } from "zod";

import {
  ApproverGroup,
  MatchType,
  Priority,
  RuleField,
  RuleOperator,
  RuleOutcome,
} from "@/enums/approval-rule";

const ruleValue = z.union([z.string(), z.number()]);

const conditionSchema = z.object({
  field: z.enum(RuleField),
  operator: z.enum(RuleOperator),
  // Text for amounts, weights and chapters. One or more choices for the others.
  value: z
    .union([ruleValue, z.array(ruleValue)])
    .nullable()
    .refine(
      (value) => value !== null && String(value).trim() !== "",
      "Enter or choose a value",
    ),
});

const approvalRuleSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(255),
    isActive: z.boolean(),
    matchType: z.enum(MatchType),
    conditions: z.array(conditionSchema).min(1, "Add at least one condition").max(20),
    outcome: z.enum(RuleOutcome),
    requiredApprovals: z.number(),
    approverGroup: z.enum(ApproverGroup),
    approverUserIds: z.array(z.number()),
    priority: z.enum(Priority),
    rejectReason: z.string().trim().max(1000),
  })
  .superRefine((rule, context) => {
    if (rule.outcome === RuleOutcome.AUTO_REJECT) {
      if (!rule.rejectReason) {
        context.addIssue({
          code: "custom",
          path: ["rejectReason"],
          message: "Write the reason that people will see",
        });
      }
      return;
    }

    if (
      rule.approverGroup === ApproverGroup.NAMED_USERS &&
      rule.approverUserIds.length < rule.requiredApprovals
    ) {
      context.addIssue({
        code: "custom",
        path: ["approverUserIds"],
        message: "Choose at least as many people as the approvals needed",
      });
    }
  });

type ApprovalRuleValues = z.infer<typeof approvalRuleSchema>;

export { approvalRuleSchema };
export type { ApprovalRuleValues };
