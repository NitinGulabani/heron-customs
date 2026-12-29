"use client";

import { Button } from "@/ui/button";
import { Input, Textarea, Switch } from "@/ui/input";

import { FormAction } from "@/enums/module";
import { UnitFormProps } from "./type";
import { defaultUnit } from "./default";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useApiMutation } from "@/hooks";
import { createSchema, updateSchema } from "@/schema/unit";

const UnitForm: React.FC<UnitFormProps> = ({ action, data, close }) => {
  const { CREATE, UPDATE } = FormAction;

  const schema = {
    [CREATE]: createSchema,
    [UPDATE]: updateSchema,
  };

  const endpoint = {
    [CREATE]: "unit.create",
    [UPDATE]: "unit.update",
  };

  const values = {
    ...defaultUnit,
    name: data?.name ?? "",
    code: data?.code ?? "",
    nicUnitCode: data?.nicUnitCode ?? "",
    description: data?.description ?? "",
    isActive: data?.isActive ?? false,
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
    <form onSubmit={submit} className="w-full space-y-7">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input
          name="name"
          label="Name"
          placeholder="Unit name"
          control={control}
          required
        />

        <Input
          name="code"
          label="Code"
          placeholder="Unit code"
          control={control}
          required
        />

        <Input
          name="nicUnitCode"
          label="NIC code"
          placeholder="NIC unit code"
          control={control}
        />
      </div>

      <Textarea
        name="description"
        label="Description"
        placeholder="Description"
        control={control}
        length={500}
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

export default UnitForm;
