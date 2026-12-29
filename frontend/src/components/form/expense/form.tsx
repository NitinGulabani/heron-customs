"use client";

import { useRef } from "react";
import { Button } from "@/ui/button";
import { Calendar, Input, Select, Textarea } from "@/ui/input";

import { FormAction } from "@/enums/module";
import { ExpenseFormProps, ExpenseFormType } from "./type";
import { PaymentMethod } from "@/enums/payment";
import { defaultExpense } from "./default";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useApiMutation } from "@/hooks";
import { createSchema, updateSchema } from "@/schema/expense";
import { toOptions } from "@/ui/utils";

import { Upload } from "@/ui/dynamic";
import { UploadPurpose } from "@/enums/upload";
import { defaultUpload } from "../default";
import { DocumentTemplate } from "@/components/template";

const ExpenseForm: React.FC<ExpenseFormProps> = ({
  action = FormAction.CREATE,
  data,
  close,
}) => {
  const { CREATE, UPDATE } = FormAction;

  /*
  |--------------------------------------------------------------------------
  | Schema
  |--------------------------------------------------------------------------
  */

  const schema = {
    [CREATE]: createSchema,
    [UPDATE]: updateSchema,
  };

  /*
  |--------------------------------------------------------------------------
  | Endpoint
  |--------------------------------------------------------------------------
  */

  const endpoint = {
    [CREATE]: "expense.create",
    [UPDATE]: "expense.update",
  };

  /*
  |--------------------------------------------------------------------------
  | Values
  |--------------------------------------------------------------------------
  */

  const values: ExpenseFormType = {
    amount: data?.amount ?? defaultExpense.amount,
    note: data?.note ?? "",
    paymentMethod: data?.paymentMethod ?? defaultExpense.paymentMethod,
    date: data?.date ? new Date(data.date) : defaultExpense.date,

    attachmentUpload: data?.attachmentUpload
      ? {
          id: Number(data.attachmentUpload.id),
          url: data.attachmentUpload.url || null,
          originalName: data.attachmentUpload.originalName ?? null,
        }
      : null,
  };

  /*
  |--------------------------------------------------------------------------
  | Form
  |--------------------------------------------------------------------------
  */

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
    reset,
    getValues,
  } = useForm({
    resolver: zodResolver(schema[action]),
    defaultValues: values,
  });

  /*
  |--------------------------------------------------------------------------
  | Upload
  |--------------------------------------------------------------------------
  */

  const uploadRef = useRef<{ upload: () => Promise<boolean> }>(null);

  /*
  |--------------------------------------------------------------------------
  | Mutation
  |--------------------------------------------------------------------------
  */

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: close,
  });

  /*
  |--------------------------------------------------------------------------
  | Submit
  |--------------------------------------------------------------------------
  */

  const submit = handleSubmit(async () => {
    const uploaded = await uploadRef.current?.upload();

    if (!uploaded) {
      return;
    }

    /*
     * Read the values again AFTER the upload. The snapshot handed to
     * handleSubmit was taken before the upload, so it still holds the
     * temporary local file; the real upload id is only in the form now.
     */
    const formData = getValues();

    const parsed = schema[action]?.parse(formData);
    const { attachmentUpload, ...payload } = parsed;

    mutate({
      endpoint: endpoint[action],
      data: {
        ...payload,
        attachmentUploadId: attachmentUpload?.id ?? null,
      },

      ...(action === CREATE
        ? {}
        : {
            params: {
              id: String(data?.id),
            },
          }),
    });
  });
  /*
  |--------------------------------------------------------------------------
  | Debugging
  |--------------------------------------------------------------------------
  */

  console.log("errors", errors);
  console.log("values", getValues());
  /*
  |--------------------------------------------------------------------------
  | Options
  |--------------------------------------------------------------------------
  */

  const paymentMethodOptions = toOptions(PaymentMethod);

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <form onSubmit={submit} className="w-full space-y-7">
      <Upload
        ref={uploadRef}
        name="attachmentUpload"
        control={control}
        template={DocumentTemplate}
        target={UploadPurpose.EXPENSE_ATTACHMENT}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Input
          name="amount"
          label="Amount"
          placeholder="Expense amount"
          control={control}
          type="number"
          required
        />

        <Select
          name="paymentMethod"
          label="Payment Method"
          placeholder="Select payment method"
          control={control}
          options={paymentMethodOptions}
          required
        />

        <Calendar
          name="date"
          label="Date"
          placeholder="Expense date"
          control={control}
          required
        />
      </div>

      <Textarea
        name="note"
        label="Note"
        placeholder="Expense note"
        control={control}
        length={1000}
        rows={4}
      />

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          icon="undo"
          label="Reset"
          onClick={() => reset(values)}
        />

        <Button
          type="submit"
          icon="save"
          label="Save"
          loading={isSubmitting || isPending}
        />
      </div>
    </form>
  );
};

export default ExpenseForm;
