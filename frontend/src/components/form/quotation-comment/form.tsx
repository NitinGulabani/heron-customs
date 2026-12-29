"use client";

import { Button } from "@/ui/button";
import { Calendar, Textarea } from "@/ui/input";

import { FormAction } from "@/enums/module";
import { useApiMutation } from "@/hooks";
import { createSchema } from "@/schema/quotation-comment";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { defaultQuotationComment } from "./default";
import { QuotationCommentFormProps, QuotationCommentFormType } from "./type";

const QuotationCommentForm = ({ action = FormAction.CREATE, quotationId, close }: QuotationCommentFormProps) => {
  const { CREATE } = FormAction;

  const schema = {
    [CREATE]: createSchema,
  };

  const endpoint = {
    [CREATE]: "quotation.comments.create",
  };

  const values: QuotationCommentFormType = {
    quotationId,
    comment: defaultQuotationComment.comment,
    followUpDate: defaultQuotationComment.followUpDate,
  };

  const { control, handleSubmit, setError, reset } = useForm({
    resolver: zodResolver(schema[action]),
    defaultValues: values,
  });

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: close,
  });

  const submit = handleSubmit((formData) => {
    mutate({
      endpoint: endpoint[action],
      data: formData,
    });
  });

  return (
    <form onSubmit={submit} className="w-full space-y-4">
      <Calendar name="followUpDate" label="Follow Up Date" placeholder="Select follow up date" control={control} />

      <Textarea name="comment" label="Notes" placeholder="Write a note" control={control} length={5000} rows={4} required />

      <div className="flex items-center justify-end gap-2">
        <Button type="button" icon="undo" label="Reset" onClick={() => reset(values)} />

        <Button type="submit" icon="save" label="Save" loading={isPending} />
      </div>
    </form>
  );
};

export default QuotationCommentForm;
