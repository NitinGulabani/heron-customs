import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Section } from "@/ui";
import { Button } from "@/ui/button";
import { Input, Textarea } from "@/ui/input";
import { Modal } from "@/ui/modal";

import { useApiMutation, useCache, useToast } from "@/hooks";
import { DeclarationStatus } from "@/enums/declaration";
import { clearSchema, holdSchema, lodgeSchema } from "@/schema/declaration";
import { handleServerError } from "@/system/api";
import { DeclarationDetailType } from "@/types/declaration";

type StepValues = { lodgementNumber?: string; reason?: string; reference?: string };

type StepConfig = {
  title: string;
  label: string;
  button: string;
  field: keyof StepValues;
  hint: string;
  schema: z.ZodType<StepValues, StepValues>;
};

type StepKey = "lodge" | "hold" | "clear";

const STEPS: Record<StepKey, StepConfig> = {
  lodge: {
    title: "Lodge Declaration",
    label: "Lodgement number from customs",
    button: "Lodge",
    field: "lodgementNumber",
    hint: "The time of lodging is saved now and decides whether it was in time.",
    schema: lodgeSchema,
  },
  hold: {
    title: "Record Hold",
    label: "Reason that customs gave",
    button: "Record hold",
    field: "reason",
    hint: "All Admins are emailed the reason.",
    schema: holdSchema,
  },
  clear: {
    title: "Record Clearance",
    label: "Clearance reference from customs",
    button: "Record clearance",
    field: "reference",
    hint: "This is final.",
    schema: clearSchema,
  },
};

type StepFormProps = {
  step: StepKey;
  declaration: DeclarationDetailType;
  close: () => void;
};

const StepForm = ({ step, declaration, close }: StepFormProps) => {
  const { label, button, field, hint, schema } = STEPS[step];
  const { showMessage } = useToast();
  const { invalidate } = useCache();

  // The version on screen when the form was opened
  const [version] = useState(declaration.version);

  const { control, handleSubmit, setError } = useForm<StepValues>({
    resolver: zodResolver(schema),
    defaultValues: { [field]: "" },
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

  const submit = handleSubmit((values) => {
    mutate({
      endpoint: `declaration.${step}`,
      params: { id: declaration.id },
      data: { version, ...values },
    });
  });

  return (
    <form onSubmit={submit} className="space-y-4 w-full p-2">
      {step === "hold" ? (
        <Textarea name={field} label={label} control={control} required />
      ) : (
        <Input name={field} label={label} control={control} required />
      )}
      <p className="text-sm text-muted-foreground">{hint}</p>
      <div className="flex justify-end">
        <Button type="submit" label={button} loading={isPending} />
      </div>
    </form>
  );
};

/** For Admins: what customs decided about an Approved declaration. */
const CustomsActions = ({ declaration }: { declaration: DeclarationDetailType }) => {
  const [step, setStep] = useState<StepKey | null>(null);
  const close = () => setStep(null);

  const { status } = declaration;
  const canLodge = status === DeclarationStatus.APPROVED;
  const isAtCustoms = status === DeclarationStatus.LODGED || status === DeclarationStatus.HELD;
  // An open form stays when someone else is first. Sending it explains why it is too late.
  if (!canLodge && !isAtCustoms && step === null) return null;

  return (
    <Section title="Customs steps">
      <div className="flex flex-wrap gap-3">
        {canLodge && <Button label="Lodge" icon="send" onClick={() => setStep("lodge")} />}
        {isAtCustoms && (
          <>
            <Button label="Record clearance" icon="check" onClick={() => setStep("clear")} />
            <Button
              label={status === DeclarationStatus.HELD ? "Change hold reason" : "Record hold"}
              icon="ban"
              status="warning"
              onClick={() => setStep("hold")}
            />
          </>
        )}
      </div>

      <Modal open={step !== null} onClose={close}>
        {step && (
          <Modal.Form title={STEPS[step].title} close={close} size="lg">
            <StepForm step={step} declaration={declaration} close={close} />
          </Modal.Form>
        )}
      </Modal>
    </Section>
  );
};

export { CustomsActions };
