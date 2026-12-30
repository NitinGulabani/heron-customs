import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Section } from "@/ui";
import { Button } from "@/ui/button";
import { Textarea } from "@/ui/input";
import { Modal } from "@/ui/modal";

import { useApiMutation, useCache, useToast } from "@/hooks";
import { commentSchema, requiredCommentSchema } from "@/schema/declaration";
import { handleServerError } from "@/system/api";
import { DeclarationDetailType } from "@/types/declaration";

const DECISIONS = {
  approve: {
    title: "Approve Declaration",
    label: "Comment (optional)",
    button: "Approve",
    field: "comment",
    hint: null,
  },
  return: {
    title: "Return Declaration",
    label: "What should be corrected or answered?",
    button: "Return",
    field: "comment",
    hint: "The person who submitted it is emailed your comment.",
  },
  reject: {
    title: "Reject Declaration",
    label: "Reason",
    button: "Reject",
    field: "reason",
    hint: "This is final. The person who submitted it is emailed your reason.",
  },
} as const;

type DecisionKey = keyof typeof DECISIONS;

type DecisionFormProps = {
  decision: DecisionKey;
  declaration: DeclarationDetailType;
  close: () => void;
};

const DecisionForm = ({ decision, declaration, close }: DecisionFormProps) => {
  const { label, button, field, hint } = DECISIONS[decision];
  const isOptional = decision === "approve";
  const { showMessage } = useToast();
  const { invalidate } = useCache();

  // The version on screen when the form was opened
  const [version] = useState(declaration.version);

  const { control, handleSubmit, setError } = useForm<{ comment: string }>({
    resolver: zodResolver(isOptional ? commentSchema : requiredCommentSchema),
    defaultValues: { comment: "" },
  });

  const { mutate, isPending } = useApiMutation({
    success: close,
    error: (error) => {
      handleServerError({ error, handler: showMessage, setError });
      // Someone else was first, so show what they changed
      if (error.status === 409) {
        invalidate("declaration.detail");
        close();
      }
    },
  });

  const submit = handleSubmit(({ comment }) => {
    mutate({
      endpoint: `declaration.${decision}`,
      params: { id: declaration.id },
      data: { version, [field]: comment },
    });
  });

  return (
    <form onSubmit={submit} className="space-y-4 w-full p-2">
      <Textarea name="comment" label={label} control={control} required={!isOptional} />
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <div className="flex justify-end">
        <Button
          type="submit"
          label={button}
          status={decision === "reject" ? "danger" : "default"}
          loading={isPending}
        />
      </div>
    </form>
  );
};

type DecisionActionsProps = {
  declaration: DeclarationDetailType;
  canDecide: boolean;
  onTyping: (isTyping: boolean) => void;
};

/** For someone whose approval is pending. */
const DecisionActions = ({ declaration, canDecide, onTyping }: DecisionActionsProps) => {
  const [decision, setDecision] = useState<DecisionKey | null>(null);
  const close = () => setDecision(null);
  const isOpen = decision !== null;

  useEffect(() => {
    if (!isOpen) return;
    onTyping(true);
    return () => onTyping(false);
  }, [isOpen, onTyping]);

  // An open comment stays when a colleague decides first. Sending it explains why it is too late.
  if (!canDecide && !isOpen) return null;

  return (
    <Section title="Your decision">
      <div className="flex flex-wrap gap-3">
        <Button label="Approve" icon="check" onClick={() => setDecision("approve")} />
        <Button label="Return" icon="undo" status="warning" onClick={() => setDecision("return")} />
        <Button label="Reject" icon="ban" status="danger" onClick={() => setDecision("reject")} />
      </div>

      <Modal open={isOpen} onClose={close}>
        {decision && (
          <Modal.Form title={DECISIONS[decision].title} close={close} size="lg">
            <DecisionForm decision={decision} declaration={declaration} close={close} />
          </Modal.Form>
        )}
      </Modal>
    </Section>
  );
};

export { DecisionActions };
