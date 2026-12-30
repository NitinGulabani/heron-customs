import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/ui/button";
import { Select } from "@/ui/input";
import { Modal } from "@/ui/modal";

import { useApi, useApiMutation, useCache, useToast } from "@/hooks";
import { titleCase } from "@/lib/formatter";
import { reassignSchema } from "@/schema/declaration";
import { handleServerError } from "@/system/api";
import { ApproverType } from "@/types/approval-rule";
import { DeclarationDetailType, ReviewType } from "@/types/declaration";

type ReassignFormProps = {
  declaration: DeclarationDetailType;
  review: ReviewType;
  close: () => void;
};

const ReassignForm = ({ declaration, review, close }: ReassignFormProps) => {
  const { id, reviews, reviewRound } = declaration;
  const { showMessage } = useToast();
  const { invalidate } = useCache();
  const [version] = useState(declaration.version);
  const { data } = useApi({ endpoint: "declaration.approvers", params: { id } });

  const { control, handleSubmit, setError } = useForm({ resolver: zodResolver(reassignSchema) });

  const { mutate, isPending } = useApiMutation({
    success: close,
    error: (error) => {
      handleServerError({ error, handler: showMessage, setError });
      if (error.status === 409) {
        invalidate("declaration.detail");
        close();
      }
    },
  });

  const submit = handleSubmit(({ toUserId }) => {
    mutate({
      endpoint: "declaration.reassign",
      params: { id },
      data: { version, fromUserId: review.user.id, toUserId },
    });
  });

  const asked = new Set(
    reviews.filter(({ round }) => round === reviewRound).map(({ user }) => user.id),
  );
  const people: ApproverType[] = (data ?? []).filter(
    (person: ApproverType) => person.id !== review.user.id,
  );

  return (
    <form onSubmit={submit} className="space-y-5 w-full p-2">
      <p className="text-sm">
        {review.user.name} will no longer be asked to approve this declaration.
      </p>
      <Select
        name="toUserId"
        label="Ask instead"
        placeholder="Choose an approver"
        control={control}
        options={people.map((person) => ({
          value: person.id,
          label: `${person.name} (${titleCase(person.role)}${
            asked.has(person.id) ? ", already asked" : ""
          })`,
        }))}
        autoSelect={false}
        searchable
        required
      />
      {data && people.length === 0 && (
        <p className="text-sm text-danger">Nobody else can approve this declaration.</p>
      )}
      <div className="flex justify-end">
        <Button type="submit" icon="assign" label="Reassign" loading={isPending} />
      </div>
    </form>
  );
};

type ReassignModalProps = Omit<ReassignFormProps, "review"> & { review: ReviewType | null };

const ReassignModal = ({ declaration, review, close }: ReassignModalProps) => (
  <Modal open={review !== null} onClose={close}>
    {review && (
      <Modal.Form title="Reassign Approval" close={close} size="lg">
        <ReassignForm declaration={declaration} review={review} close={close} />
      </Modal.Form>
    )}
  </Modal>
);

export { ReassignModal };
