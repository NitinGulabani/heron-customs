
import { Button } from "@/ui/button";
import { Input, Select, Switch } from "@/ui/input";

import { FormAction } from "@/enums/module";
import { UserFormProps, UserFormType } from "./type";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useApiMutation } from "@/hooks";
import { createSchema, updateSchema } from "@/schema/user";

import { timezoneOptions, toOptions } from "@/lib/formatter";
import { UserRole } from "@/enums/user";

const defaultTimezone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

const UserForm: React.FC<UserFormProps> = ({ action, data, close }) => {
  const { CREATE, UPDATE } = FormAction;

  const roleOptions = toOptions(UserRole);

  const isCreate = action === CREATE;
  const schema = isCreate ? createSchema : updateSchema;
  const endpoint = isCreate ? "user.create" : "user.update";

  const values: UserFormType = {
    name: data?.name ?? "",
    email: data?.email ?? "",
    password: "",
    role: (data?.role as UserRole) ?? UserRole.DECLARANT,
    timezone: data?.timezone ?? defaultTimezone(),
    isActive: data?.isActive ?? true,
  };

  const timezones = useMemo(
    () => timezoneOptions(values.timezone),
    [values.timezone],
  );

  const { control, handleSubmit, setError, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: values,
  });

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: () => {
      close();
    },
  });

  const submit = handleSubmit((formData) => {
    const payload = { ...formData };

    if (!isCreate && !payload.password) {
      delete payload.password;
    }

    mutate({
      endpoint,
      data: payload,
      ...(isCreate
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

        <Input
          name="email"
          label="Email"
          placeholder="Email address"
          type="email"
          control={control}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Input
          name="password"
          label="Password"
          placeholder={isCreate ? "Password" : "Leave blank to keep"}
          type="password"
          control={control}
          toggleable
          required={isCreate}
        />

        <Select
          name="role"
          label="Role"
          placeholder="Select role"
          control={control}
          options={roleOptions}
          required
        />
      </div>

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

        <Switch name="isActive" label="Active" control={control} />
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

export default UserForm;
