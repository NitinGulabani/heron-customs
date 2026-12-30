import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/ui/button";
import { Input } from "@/ui/input";

import { EVENT_LABELS } from "@/components/webhook";
import { WebhookEvent } from "@/enums/webhook";
import { useApiMutation } from "@/hooks";
import { webhookSchema, WebhookValues } from "@/schema/webhook";
import { NewWebhookType } from "@/types/webhook";

const WebhookForm = ({ onCreated }: { onCreated: (webhook: NewWebhookType) => void }) => {
  const { control, handleSubmit, setError } = useForm<WebhookValues>({
    resolver: zodResolver(webhookSchema),
    defaultValues: { url: "", events: Object.values(WebhookEvent) },
  });

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: (response) => onCreated(response.data),
  });

  const submit = handleSubmit((values) => {
    mutate({ endpoint: "webhook.create", data: values });
  });

  return (
    <form onSubmit={submit} className="space-y-7 w-full p-2">
      <Input
        name="url"
        label="URL"
        placeholder="https://partner.com/webhooks"
        control={control}
        required
      />

      <Controller
        name="events"
        control={control}
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <fieldset className="space-y-2 text-sm">
            <legend className="mb-2 font-medium">Send a message when</legend>
            {Object.values(WebhookEvent).map((event) => (
              <label key={event} className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={value.includes(event)}
                  onChange={({ target }) =>
                    onChange(
                      target.checked ? [...value, event] : value.filter((item) => item !== event),
                    )
                  }
                />
                {EVENT_LABELS[event]} <code className="text-muted-foreground">{event}</code>
              </label>
            ))}
            {error && <p className="text-danger">{error.message}</p>}
          </fieldset>
        )}
      />

      <div className="flex justify-end">
        <Button type="submit" icon="save" label="Add" loading={isPending} />
      </div>
    </form>
  );
};

export default WebhookForm;
