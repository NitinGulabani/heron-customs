import { useMemo } from "react";
import { Control, UseFormSetValue, useWatch } from "react-hook-form";

import { IconButton } from "@/ui/button";
import { Input, Select } from "@/ui/input";
import { InputVariant } from "@/ui/input/base/enum";

import { FIELD_LABELS, OPERATOR_LABELS } from "@/components/approval-rule";
import { RuleField, RuleOperator } from "@/enums/approval-rule";
import { useApi } from "@/hooks";
import { countryOptions, toOptions } from "@/lib/formatter";
import { ApprovalRuleValues } from "@/schema/approval-rule";
import { useUser } from "@/stores/user";

const CHOICE_FIELDS = [RuleField.ORIGIN_COUNTRY, RuleField.IMPORTER];

const fieldOptions = toOptions(FIELD_LABELS, { reverse: true });

/** Greater and less than only make sense for numbers. */
const operatorOptions = (field: RuleField) =>
  toOptions(OPERATOR_LABELS, { reverse: true }).filter(
    ({ value }) =>
      !CHOICE_FIELDS.includes(field) ||
      (value !== RuleOperator.GREATER_THAN && value !== RuleOperator.LESS_THAN),
  );

type ConditionRowProps = {
  index: number;
  control: Control<ApprovalRuleValues>;
  setValue: UseFormSetValue<ApprovalRuleValues>;
  onRemove?: () => void;
};

const ConditionRow = ({ index, control, setValue, onRemove }: ConditionRowProps) => {
  const { user } = useUser();
  const { field, operator } = useWatch({ control, name: `conditions.${index}` });
  const importers = useApi({
    endpoint: "importer.options",
    enabled: field === RuleField.IMPORTER,
  });
  const countries = useMemo(countryOptions, []);

  const isChoice = CHOICE_FIELDS.includes(field);
  const isList = operator === RuleOperator.ONE_OF;
  const name = `conditions.${index}.value` as const;

  const clear = (nextField: RuleField, nextOperator: RuleOperator) => {
    const isNextList = nextOperator === RuleOperator.ONE_OF;
    const isNextChoice = CHOICE_FIELDS.includes(nextField);
    setValue(name, isNextChoice ? (isNextList ? [] : null) : "");
  };

  const placeholders: Partial<Record<RuleField, string>> = {
    [RuleField.VALUE]: `Amount in ${user?.organisation?.baseCurrency ?? "base currency"}`,
    [RuleField.GROSS_WEIGHT]: "Weight in kg",
    [RuleField.TARIFF_CHAPTER]: "First 2 digits",
  };

  return (
    <div className="grid grid-cols-1 items-start gap-2 md:grid-cols-[1fr_1fr_2fr_auto]">
      <Select
        name={`conditions.${index}.field`}
        control={control}
        options={fieldOptions}
        variant={InputVariant.NORMAL}
        onChange={(value: unknown) => {
          const next = value as RuleField;
          const isAllowed = operatorOptions(next).some((option) => option.value === operator);
          const nextOperator = isAllowed ? operator : RuleOperator.EQUALS;
          setValue(`conditions.${index}.operator`, nextOperator);
          clear(next, nextOperator);
        }}
      />
      <Select
        name={`conditions.${index}.operator`}
        control={control}
        options={operatorOptions(field)}
        variant={InputVariant.NORMAL}
        onChange={(value: unknown) => {
          const next = value as RuleOperator;
          // Keep the value unless it changes between one choice and several
          if ((next === RuleOperator.ONE_OF) !== isList) clear(field, next);
        }}
      />
      {isChoice ? (
        <Select
          key={`${field}-${isList}`}
          name={name}
          control={control}
          options={field === RuleField.IMPORTER ? toOptions(importers.data) : countries}
          placeholder={isList ? "Choose one or more" : "Choose"}
          variant={InputVariant.NORMAL}
          multiple={isList}
          autoSelect={false}
          searchable
        />
      ) : (
        <Input
          name={name}
          control={control}
          placeholder={
            isList ? `${placeholders[field]}, separated by commas` : placeholders[field]
          }
          variant={InputVariant.NORMAL}
        />
      )}
      <IconButton icon="trash" title="Remove condition" disabled={!onRemove} onClick={onRemove} />
    </div>
  );
};

export { CHOICE_FIELDS, ConditionRow };
