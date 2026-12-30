import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/ui/button";
import { Input, Select, Switch } from "@/ui/input";

import { useApiMutation } from "@/hooks";
import { portSchema } from "@/schema/master";
import { timezoneOptions } from "@/lib/formatter";

import { PortFormProps } from "./type";

const PortForm: React.FC<PortFormProps> = ({ data, close }) => {
  const timezones = useMemo(() => timezoneOptions(data?.timezone), [data?.timezone]);

  const { control, handleSubmit, setError } = useForm({
    resolver: zodResolver(portSchema),
    defaultValues: {
      name: data?.name ?? "",
      timezone: data?.timezone ?? "",
      cutOffTime: data?.cutOffTime ?? "16:00",
      isActive: data?.isActive ?? true,
    },
  });

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: close,
    invalidate: ["declaration.list", "declaration.detail"],
  });

  const submit = handleSubmit((values) => {
    mutate({
      endpoint: data ? "port.update" : "port.create",
      data: values,
      params: data ? { id: data.id } : null,
    });
  });

  return (
    <form onSubmit={submit} className="space-y-7 w-full p-2">
      <Input name="name" label="Name" placeholder="Port name" control={control} required />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Select
          name="timezone"
          label="Timezone"
          placeholder="Select timezone"
          control={control}
          options={timezones}
          searchable
          required
        />

        <Input
          name="cutOffTime"
          label="Daily cut-off (port time)"
          placeholder="16:00"
          control={control}
          required
        />
      </div>

      <Switch name="isActive" label="Active" control={control} />

      {data && (
        <p className="text-sm text-muted-foreground">
          Changing the timezone or cut-off updates the deadline of every declaration
          for this port that is not lodged yet.
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" icon="save" label="Save" loading={isPending} />
      </div>
    </form>
  );
};

export default PortForm;
