"use client";

import { Button } from "@/ui/button";
import { Input, Textarea, Switch } from "@/ui/input";

import { FormAction } from "@/enums/module";
import { ModuleFormProps } from "./type";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useApiMutation } from "@/hooks";
import { createSchema, updateSchema } from "@/schema/module";

import SortableField from "@/ui/sortable-field";
import PermissionItem from "./item";
import { defaultPermission } from "./default";
import { PermissionType } from "@/types/role-permission";

const ModuleForm: React.FC<ModuleFormProps> = ({ action, data, close }) => {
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
    [CREATE]: "module.create",
    [UPDATE]: "module.update",
  };

  /*
  |--------------------------------------------------------------------------
  | Values
  |--------------------------------------------------------------------------
  */

  const values = {
    name: data?.name ?? "",
    description: data?.description ?? "",
    isActive: data?.isActive ?? true,

    permissions:
      data?.permissions?.map((permission: PermissionType) => ({
        id: permission.id,
        name: permission.name ?? "",
        description: permission.description ?? "",
      })) ?? [],
  };
  /*
  |--------------------------------------------------------------------------
  | Form
  |--------------------------------------------------------------------------
  */

  const { control, handleSubmit, setError, reset } = useForm({
    resolver: zodResolver(schema[action]),
    defaultValues: values,
  });

  /*
  |--------------------------------------------------------------------------
  | Mutation
  |--------------------------------------------------------------------------
  */

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,

    success: () => {
      close();
    },
  });

  /*
  |--------------------------------------------------------------------------
  | Submit
  |--------------------------------------------------------------------------
  */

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

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <form onSubmit={submit} className="space-y-4 w-full">
      <Input name="name" label="Name" placeholder="Module name" control={control} required />

      <Textarea name="description" label="Description" placeholder="Description" control={control} rows={4} />

      <SortableField
        name="permissions"
        label="Permissions"
        control={control}
        schema={defaultPermission}
        dragPosition="start"
        deletePosition="end"
        classes={{
          parent: "sortable-table",
          container: "sortable-table-row",
          content: "sortable-table-fields",
        }}
        renderFirst={
          <div className="sortable-table-header">
            <span />
            <span>Permission Name</span>
            <span>Description</span>
            <span>Action</span>
          </div>
        }
        render={({ name, index, control }) => <PermissionItem name={name} index={index} control={control} />}
      />

      <div className="flex items-center justify-between gap-2">
        <Switch name="isActive" label="Active" control={control} />

        <div className="flex items-center gap-2">
          <Button type="button" icon="undo" label="Reset" onClick={() => reset(values)} />

          <Button type="submit" icon="save" label="Save" loading={isPending} />
        </div>
      </div>
    </form>
  );
};

export default ModuleForm;
