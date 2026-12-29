"use client";

import { Button } from "@/ui/button";
import { Input, PhoneInput, Select } from "@/ui/input";

import { FormAction } from "@/enums/module";
import { StaffFormProps, StaffFormType } from "./type";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useApi, useApiMutation } from "@/hooks";
import { createSchema, updateSchema } from "@/schema/staff";

import { JobRoleType } from "@/types/role-permission";
import { parsePhone, toOptions } from "@/lib/formatter";
import { UserStatus } from "@/enums/user";

const StaffForm: React.FC<StaffFormProps> = ({ action, data, close }) => {
  const { CREATE, UPDATE } = FormAction;

  const statusOptions = toOptions(UserStatus);

  const schema = {
    [CREATE]: createSchema,
    [UPDATE]: updateSchema,
  };

  const endpoint = {
    [CREATE]: "staff.create",
    [UPDATE]: "staff.update",
  };

  const values: StaffFormType = {
    name: data?.name ?? "",
    email: data?.email ?? "",
    phone: data?.phone
      ? parsePhone(data.phone)
      : {
          code: "",
          number: "",
        },
    status: data?.status ?? UserStatus.ACTIVE,
    jobRoleId: data?.jobRole?.id ?? 0,
  };

  const { control, handleSubmit, setError, reset } = useForm({
    resolver: zodResolver(schema[action]),
    defaultValues: values,
  });

  /*
  |--------------------------------------------------------------------------
  | Job Roles
  |--------------------------------------------------------------------------
  */

  const jobRoleQuery = useApi({
    endpoint: "jobRole.list",
    query: {
      limit: 100,
    },
  });

  const { data: jobRoles } = jobRoleQuery;

  const jobRoleOptions = (jobRoles ?? []).map((jobRole: JobRoleType) => ({
    label: jobRole.name,
    value: jobRole.id,
  }));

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

  return (
    <form onSubmit={submit} className="space-y-7 w-full p-2">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Input
          name="name"
          label="Name"
          placeholder="Name"
          control={control}
          required
        />

        <Select
          name="jobRoleId"
          label="Job Role"
          placeholder="Select job role"
          control={control}
          options={jobRoleOptions}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <PhoneInput
          name="phone"
          label="Phone"
          placeholder="Phone number"
          control={control}
          required
        />

        <Input
          name="email"
          label="Email"
          placeholder="Email address"
          type="email"
          control={control}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Select
          name="status"
          label="Status"
          placeholder="Select status"
          control={control}
          options={statusOptions}
        />
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          icon="undo"
          label="Reset"
          onClick={() => reset(values)}
        />

        <Button type="submit" icon="save" label="Save" loading={isPending} />
      </div>
    </form>
  );
};

export default StaffForm;
