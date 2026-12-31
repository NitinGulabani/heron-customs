import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/ui/button";
import { Input, Select, Switch, Textarea } from "@/ui/input";

import { GROUP_LABELS, RulePreview } from "@/components/approval-rule";
import {
  ApproverGroup,
  MatchType,
  Priority,
  RuleField,
  RuleOperator,
  RuleOutcome,
} from "@/enums/approval-rule";
import { useApi, useApiMutation } from "@/hooks";
import { titleCase, toOptions } from "@/lib/formatter";
import { approvalRuleSchema, ApprovalRuleValues } from "@/schema/approval-rule";
import { ApprovalRuleType, ApproverType, RulePreviewType } from "@/types/approval-rule";

import { CHOICE_FIELDS, ConditionRow } from "./condition";
import { ApprovalRuleFormProps } from "./type";

type ConditionValues = ApprovalRuleValues["conditions"][number];

const EMPTY_CONDITION: ConditionValues = {
  field: RuleField.VALUE,
  operator: RuleOperator.GREATER_THAN,
  value: "",
};

const MATCH_OPTIONS = [
  { value: MatchType.AND, label: "All conditions match (AND)" },
  { value: MatchType.OR, label: "Any condition matches (OR)" },
];

const OUTCOME_OPTIONS = [
  { value: RuleOutcome.REQUIRE_APPROVALS, label: "Ask for approvals" },
  { value: RuleOutcome.AUTO_REJECT, label: "Reject automatically" },
];

const COUNT_OPTIONS = [1, 2, 3].map((value) => ({ value, label: String(value) }));

const GROUP_OPTIONS = Object.values(ApproverGroup).map((value) => ({
  value,
  label: GROUP_LABELS[value].replace(/^./, (first) => first.toUpperCase()),
}));

const isTextList = ({ field, operator }: ConditionValues) =>
  operator === RuleOperator.ONE_OF && !CHOICE_FIELDS.includes(field);

const toValues = (rule?: ApprovalRuleType | null): ApprovalRuleValues => ({
  name: rule?.name ?? "",
  isActive: rule?.isActive ?? true,
  matchType: rule?.matchType ?? MatchType.AND,
  conditions: rule?.conditions.map((condition) => ({
    ...condition,
    value: isTextList(condition) ? [condition.value].flat().join(", ") : condition.value,
  })) ?? [EMPTY_CONDITION],
  outcome: rule?.outcome ?? RuleOutcome.REQUIRE_APPROVALS,
  requiredApprovals: rule?.requiredApprovals ?? 1,
  approverGroup: rule?.approverGroup ?? ApproverGroup.ALL_BROKERS,
  approverUserIds: rule?.approverUserIds ?? [],
  priority: rule?.priority ?? Priority.NORMAL,
  rejectReason: rule?.rejectReason ?? "",
});

const toConditions = (values: ApprovalRuleValues["conditions"]) =>
  values.map((condition) => ({
    ...condition,
    value: isTextList(condition)
      ? String(condition.value).split(",").map((item) => item.trim()).filter(Boolean)
      : condition.value,
  }));

const toBody = (values: ApprovalRuleValues) => {
  const { name, isActive, matchType, outcome, rejectReason } = values;
  const conditions = toConditions(values.conditions);
  const shared = { name, isActive, matchType, conditions, outcome };

  if (outcome === RuleOutcome.AUTO_REJECT) return { ...shared, rejectReason };

  const { requiredApprovals, approverGroup, priority } = values;
  const approverUserIds =
    approverGroup === ApproverGroup.NAMED_USERS ? values.approverUserIds : [];
  return { ...shared, requiredApprovals, approverGroup, approverUserIds, priority };
};

const ApprovalRuleForm: React.FC<ApprovalRuleFormProps> = ({ data, close }) => {
  const people = useApi({ endpoint: "approvalRule.approvers" });

  const { control, handleSubmit, setError, setValue, trigger, formState } = useForm<ApprovalRuleValues>({
    resolver: zodResolver(approvalRuleSchema),
    defaultValues: toValues(data),
  });
  const conditions = useFieldArray({ control, name: "conditions" });
  const [outcome, approverGroup] = useWatch({ control, name: ["outcome", "approverGroup"] });
  const conditionsError = formState.errors.conditions?.message;

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: close,
  });

  const [matchType, draft] = useWatch({ control, name: ["matchType", "conditions"] });
  const draftKey = JSON.stringify([matchType, draft]);
  // Kept with the draft that it is about, so an old answer disappears after a change
  const [preview, setPreview] = useState<{ key: string; data: RulePreviewType } | null>(null);
  const { mutateAsync: requestPreview, isPending: isPreviewing } = useApiMutation({
    validateHandler: setError,
    successMessage: false,
  });

  // The name and outcome can still be empty, because they decide nothing here
  const showPreview = async () => {
    if (!(await trigger(["matchType", "conditions"]))) return;
    try {
      const { data: found } = await requestPreview({
        endpoint: "approvalRule.preview",
        data: { matchType, conditions: toConditions(draft) },
      });
      setPreview({ key: draftKey, data: found });
    } catch {
      setPreview(null); // the form already shows what is wrong
    }
  };

  const submit = handleSubmit((values) => {
    mutate({
      endpoint: data ? "approvalRule.update" : "approvalRule.create",
      data: toBody(values),
      params: data ? { id: data.id } : null,
    });
  });

  return (
    <form onSubmit={submit} className="space-y-5 w-full p-2">
      <Input name="name" label="Name" placeholder="High value" control={control} required />

      <Select name="matchType" label="When" control={control} options={MATCH_OPTIONS} required />

      <div className="space-y-2">
        {conditions.fields.map((condition, index) => (
          <ConditionRow
            key={condition.id}
            index={index}
            control={control}
            setValue={setValue}
            onRemove={conditions.fields.length > 1 ? () => conditions.remove(index) : undefined}
          />
        ))}
        {conditionsError && <p className="text-sm text-danger">{conditionsError}</p>}
        <Button
          label="Add condition"
          icon="add"
          size="sm"
          onClick={() => conditions.append(EMPTY_CONDITION)}
        />
        <p className="text-sm text-muted-foreground">
          A tariff chapter matches when any goods line has it. "Does not equal" matches when no
          goods line has it.
        </p>
      </div>

      <Select name="outcome" label="Then" control={control} options={OUTCOME_OPTIONS} required />

      {outcome === RuleOutcome.AUTO_REJECT ? (
        <Textarea name="rejectReason" label="Reason" control={control} rows={3} required />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            <Select
              name="requiredApprovals"
              label="Approvals needed"
              control={control}
              options={COUNT_OPTIONS}
              required
            />
            <Select
              name="approverGroup"
              label="From"
              control={control}
              options={GROUP_OPTIONS}
              required
            />
            <Select
              name="priority"
              label="Priority"
              control={control}
              options={toOptions(Priority)}
              required
            />
          </div>
          {approverGroup === ApproverGroup.NAMED_USERS && (
            <Select
              name="approverUserIds"
              label="People"
              control={control}
              options={(people.data ?? []).map(({ id, name, role }: ApproverType) => ({
                value: id,
                label: `${name} (${titleCase(role)})`,
              }))}
              autoSelect={false}
              multiple
              searchable
              required
            />
          )}
        </>
      )}

      <Switch name="isActive" label="Active" control={control} />

      {preview?.key === draftKey && <RulePreview preview={preview.data} />}

      <div className="flex justify-end gap-2">
        <Button
          icon="eye"
          label="Preview"
          variant="outline"
          loading={isPreviewing}
          onClick={showPreview}
        />
        <Button type="submit" icon="save" label="Save" loading={isPending} />
      </div>
    </form>
  );
};

export default ApprovalRuleForm;
