import { z } from "zod";
import type { conditionSchema } from "./approval-rule.schema";
import { previewSchema, reorderSchema, ruleSchema, statusSchema } from "./approval-rule.schema";

type ConditionDto = z.infer<typeof conditionSchema>;
type RuleDto = z.infer<typeof ruleSchema>;
type RulePreviewDto = z.infer<typeof previewSchema>;
type RuleStatusDto = z.infer<typeof statusSchema>;
type ReorderRulesDto = z.infer<typeof reorderSchema>;

export type { ConditionDto, RuleDto, RulePreviewDto, RuleStatusDto, ReorderRulesDto };
