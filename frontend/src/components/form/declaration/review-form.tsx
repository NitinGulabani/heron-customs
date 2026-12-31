import { ReactNode, useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Section } from "@/ui";
import { Button, IconButton } from "@/ui/button";
import { Checkbox, Input, Select } from "@/ui/input";
import { InputVariant } from "@/ui/input/base/enum";

import { Confidence, ReadingStatusBadge } from "@/components/declaration";
import { isReading } from "@/components/declaration/reading";
import { Button as PermissionButton } from "@/components/toolkit";
import { GoodsCategory, ReadingStatus } from "@/enums/declaration";
import { useApi, useApiMutation, useToast } from "@/hooks";
import { countryOptions, currencyOptions, toHsCodeText, toOptions } from "@/lib/formatter";
import { reviewSchema, ReviewValues } from "@/schema/declaration";
import { handleServerError } from "@/system/api";
import { DeclarationDetailType } from "@/types/declaration";

const EMPTY_LINE: ReviewValues["lines"][number] = {
  description: "",
  hsCode: "",
  quantity: "",
  netWeightKg: "",
  confirmed: false,
};

const NOT_SET = { value: "", label: "Not set" };

type Option = { id: number; name: string };

// The current one can be missing, such as a port that was turned off
const withCurrent = (options: Option[] | null, { id, name }: Option) =>
  toOptions(options?.some((option) => option.id === id) ? options : [{ id, name }, ...(options ?? [])]);

const toValues = (declaration: DeclarationDetailType): ReviewValues => ({
  shipment: {
    importerId: declaration.importer.id,
    portId: declaration.port.id,
    arrivalDate: declaration.arrivalDate.slice(0, 10),
  },
  exporterName: declaration.exporterName ?? "",
  invoiceNumber: declaration.invoiceNumber ?? "",
  invoiceDate: declaration.invoiceDate?.slice(0, 10) ?? "",
  currency: declaration.currency ?? "",
  totalValue: declaration.totalValue ?? "",
  grossWeightKg: declaration.grossWeightKg ?? "",
  originCountry: declaration.originCountry ?? "",
  category: declaration.category ?? "",
  lines: declaration.lines.map((line) => ({
    id: line.id,
    description: line.description,
    hsCode: toHsCodeText(line.hsCode),
    quantity: line.quantity ?? "",
    netWeightKg: line.netWeightKg ?? "",
    confirmed: line.confirmed,
  })),
});

type FieldProps = { children: ReactNode; confidence: ReactNode };

const Field = ({ children, confidence }: FieldProps) => (
  <div className="space-y-1">
    {children}
    <div className="min-h-5">{confidence}</div>
  </div>
);

type ReviewFormProps = {
  declaration: DeclarationDetailType;
  onTyping: (isTyping: boolean) => void;
};

const DeclarationReviewForm = ({ declaration, onTyping }: ReviewFormProps) => {
  // What the form was filled from. Its version is sent back when saving.
  const [opened, setOpened] = useState(declaration);
  const [conflict, setConflict] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);

  const countries = useMemo(() => [NOT_SET, ...countryOptions()], []);
  const currencies = useMemo(() => [NOT_SET, ...currencyOptions()], []);
  const categories = useMemo(() => [NOT_SET, ...toOptions(GoodsCategory)], []);

  const importerQuery = useApi({ endpoint: "importer.options" });
  const portQuery = useApi({ endpoint: "port.options" });
  const importers = useMemo(
    () => withCurrent(importerQuery.data, opened.importer),
    [importerQuery.data, opened.importer],
  );
  const ports = useMemo(() => withCurrent(portQuery.data, opened.port), [portQuery.data, opened.port]);

  const { showMessage } = useToast();
  const { control, handleSubmit, setError, reset, formState } = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: toValues(declaration),
  });
  const { isDirty, errors } = formState;
  const lines = useFieldArray({ control, name: "lines", keyName: "key" });

  const show = (latest: DeclarationDetailType) => {
    setOpened(latest);
    setConflict(null);
    setProblems([]);
    reset(toValues(latest));
  };

  const { mutate, isPending } = useApiMutation({
    success: ({ data }) => show(data),
    error: (error) => {
      if (error.status === 409) {
        setConflict(error.message);
        return;
      }
      handleServerError({ error, handler: showMessage, setError });
    },
  });

  const { mutate: send, isPending: isSending } = useApiMutation({
    success: ({ data }) => show(data),
    error: (error) => {
      if (error.status === 409) {
        setProblems([error.message]);
        return;
      }
      // Without a status, it is a message for each field that is not ready
      setProblems(error.status ? [error.message] : Object.values(error).map(String));
    },
  });

  const { mutate: reload, isPending: isReloading } = useApiMutation({
    successMessage: false,
    success: ({ data }) => show(data),
  });

  const submit = handleSubmit((values) => {
    mutate({
      endpoint: "declaration.update",
      params: { id: opened.id },
      data: { ...values, version: opened.version },
    });
  });

  // New values appear by themselves, unless that would undo what was typed
  useEffect(() => {
    if (declaration.version <= opened.version) return;
    // The live update of the user's own change can arrive before its answer
    if (isPending || isSending) return;

    if (isDirty) {
      setConflict("This declaration changed while you were editing it.");
    } else {
      show(declaration);
    }
  }, [declaration, opened.version, isDirty, isPending, isSending]);

  // Keeps the form on the page when the new state no longer allows corrections
  useEffect(() => {
    onTyping(isDirty);
    return () => onTyping(false);
  }, [isDirty, onTyping]);

  const isDone = opened.readingStatus === ReadingStatus.DONE;

  const confidenceOf = (field: Exclude<keyof ReviewValues, "lines" | "shipment">) => (
    <Confidence
      value={opened.confidence?.[field]}
      isEdited={opened.editedFields?.includes(field)}
      isEmpty={isDone && !opened[field]}
    />
  );

  const savedLines = new Map(opened.lines.map((line) => [line.id, line]));
  const lineConfidence = (id: number | undefined, field: string) => (
    <Confidence value={id ? savedLines.get(id)?.confidence?.[field] : undefined} />
  );

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-4">
      {conflict && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-danger p-3 text-sm"
        >
          <span>{conflict} Reloading replaces what you have typed.</span>
          <Button
            label="Reload"
            icon="refresh"
            size="sm"
            loading={isReloading}
            onClick={() => reload({ endpoint: "declaration.detail", params: { id: opened.id } })}
          />
        </div>
      )}

      <Section title="Importer, port and arrival">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Select name="shipment.importerId" label="Importer" control={control} options={importers} variant={InputVariant.NORMAL} autoSelect={false} searchable required />
          <Select name="shipment.portId" label="Port of entry" control={control} options={ports} variant={InputVariant.NORMAL} autoSelect={false} searchable required />
          <Input name="shipment.arrivalDate" type="date" label="Expected arrival" control={control} variant={InputVariant.NORMAL} required />
        </div>
      </Section>

      <Section
        title="Invoice values"
        rightContent={<ReadingStatusBadge value={declaration.readingStatus} />}
      >
        {isReading(declaration) && (
          <p className="text-sm text-muted-foreground">
            The invoice is being read. Its values will appear here.
          </p>
        )}
        {declaration.readingError && (
          <p className="text-sm text-danger">
            {declaration.readingError}. You can enter the values yourself.
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Field confidence={confidenceOf("exporterName")}>
            <Input name="exporterName" label="Exporter" control={control} variant={InputVariant.NORMAL} />
          </Field>
          <Field confidence={confidenceOf("invoiceNumber")}>
            <Input name="invoiceNumber" label="Invoice number" control={control} variant={InputVariant.NORMAL} />
          </Field>
          <Field confidence={confidenceOf("invoiceDate")}>
            <Input name="invoiceDate" type="date" label="Invoice date" control={control} variant={InputVariant.NORMAL} />
          </Field>
          <Field confidence={confidenceOf("originCountry")}>
            <Select name="originCountry" label="Country of origin" control={control} options={countries} variant={InputVariant.NORMAL} searchable />
          </Field>
          <Field confidence={confidenceOf("currency")}>
            <Select name="currency" label="Currency" control={control} options={currencies} variant={InputVariant.NORMAL} searchable />
          </Field>
          <Field confidence={confidenceOf("totalValue")}>
            <Input name="totalValue" label="Total value" control={control} variant={InputVariant.NORMAL} />
          </Field>
          <Field confidence={confidenceOf("grossWeightKg")}>
            <Input
              name="grossWeightKg"
              label={
                opened.grossWeightUnit && opened.grossWeightUnit !== "kg"
                  ? `Gross weight in kg (printed in ${opened.grossWeightUnit})`
                  : "Gross weight in kg"
              }
              control={control}
              variant={InputVariant.NORMAL}
            />
          </Field>
          <Field confidence={confidenceOf("category")}>
            <Select name="category" label="Category" control={control} options={categories} variant={InputVariant.NORMAL} />
          </Field>
        </div>
      </Section>

      <Section
        title="Goods lines"
        rightContent={
          <Button label="Add line" icon="add" size="sm" onClick={() => lines.append(EMPTY_LINE)} />
        }
      >
        {lines.fields.length === 0 ? (
          <p className="text-sm text-muted-foreground">No goods lines yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr>
                  <th className="py-1">Description</th>
                  <th className="w-44">HS code</th>
                  <th className="w-32">Quantity</th>
                  <th className="w-36">Net weight (kg)</th>
                  <th className="w-24">Confirmed</th>
                  <th className="w-12" />
                </tr>
              </thead>
              <tbody>
                {lines.fields.map((line, index) => (
                  <tr key={line.key} className="border-t border-border align-top">
                    <td className="py-2 pr-2">
                      <Field confidence={lineConfidence(line.id, "description")}>
                        <Input name={`lines.${index}.description`} placeholder="Description" control={control} variant={InputVariant.NORMAL} />
                      </Field>
                    </td>
                    <td className="py-2 pr-2">
                      <Field confidence={lineConfidence(line.id, "hsCode")}>
                        <Input name={`lines.${index}.hsCode`} placeholder="0901.21" control={control} variant={InputVariant.NORMAL} />
                      </Field>
                    </td>
                    <td className="py-2 pr-2">
                      <Field confidence={lineConfidence(line.id, "quantity")}>
                        <Input name={`lines.${index}.quantity`} placeholder="Quantity" control={control} variant={InputVariant.NORMAL} />
                      </Field>
                    </td>
                    <td className="py-2 pr-2">
                      <Field confidence={lineConfidence(line.id, "netWeightKg")}>
                        <Input name={`lines.${index}.netWeightKg`} placeholder="Weight" control={control} variant={InputVariant.NORMAL} />
                      </Field>
                    </td>
                    <td className="py-4">
                      <Checkbox name={`lines.${index}.confirmed`} control={control} />
                    </td>
                    <td className="py-2">
                      <IconButton icon="trash" title="Remove line" onClick={() => lines.remove(index)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {errors.lines?.message && <p className="text-sm text-danger">{errors.lines.message}</p>}
      </Section>

      {problems.length > 0 && (
        <div role="alert" className="rounded-md border border-danger p-3 text-sm">
          <p className="font-medium">This declaration was not submitted:</p>
          <ul className="list-disc pl-5">
            {problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        {isDirty && (
          <span className="text-sm text-muted-foreground">Save your changes before you submit.</span>
        )}
        <Button type="submit" icon="save" label="Save" loading={isPending} disabled={!isDirty} />
        <PermissionButton
          icon="send"
          label="Submit for review"
          permission="declaration.submit"
          loading={isSending}
          disabled={isDirty || conflict !== null}
          onClick={() =>
            send({
              endpoint: "declaration.submit",
              params: { id: opened.id },
              data: { version: opened.version },
            })
          }
        />
      </div>
    </form>
  );
};

export { DeclarationReviewForm };
