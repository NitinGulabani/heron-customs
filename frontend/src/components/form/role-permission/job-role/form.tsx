import { Button } from "@/ui/button";

import { Input, Textarea, Switch } from "@/ui/input";

import { FormAction } from "@/enums/module";

import { JobRoleFormProps } from "./type";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { useApiMutation } from "@/hooks";

import { createSchema, updateSchema } from "@/schema/job-role";

const JobRoleForm: React.FC<JobRoleFormProps> = ({ action, data, close }) => {
  const { CREATE, UPDATE } = FormAction;

  const schema = {
    [CREATE]: createSchema,
    [UPDATE]: updateSchema,
  };

  const endpoint = {
    [CREATE]: "jobRole.create",
    [UPDATE]: "jobRole.update",
  };

  const values = {
    name: data?.name ?? "",
    description: data?.description ?? "",
    isActive: data?.isActive ?? true,
  };

  const { control, handleSubmit, setError, reset } = useForm({
    resolver: zodResolver(schema[action]),
    defaultValues: values,
  });

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: () => {
      close();
    },
  });

  const submit = handleSubmit((formData) => {
    mutate({
      endpoint: endpoint[action],
      data: formData,
      ...(action === CREATE
        ? {}
        : {
            params: {
              id: String(data?.id),
            },
          }),
    });
  });

  return (
    <form onSubmit={submit} className="space-y-7 w-full">
      <Input
        name="name"
        label="Name"
        placeholder="Job role name"
        control={control}
        required
      />

      <Textarea
        name="description"
        label="Description"
        placeholder="Description"
        control={control}
        rows={4}
      />

      <div className="flex items-center justify-between gap-2">
        <Switch name="isActive" label="Active" control={control} />

        <div className="flex items-center gap-2">
          <Button
            type="button"
            icon="undo"
            label="Reset"
            onClick={() => reset(values)}
          />

          <Button type="submit" icon="save" label="Save" loading={isPending} />
        </div>
      </div>
    </form>
  );
};

export default JobRoleForm;
