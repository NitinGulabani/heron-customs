import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/ui/button";
import { Input, Select } from "@/ui/input";

import { ApiAccess } from "@/enums/api-key";
import { useApiMutation } from "@/hooks";
import { apiKeySchema } from "@/schema/api-key";

import { ApiKeyFormProps } from "./type";

const ACCESS_OPTIONS = [
  { label: "Read-only: list and get declarations", value: ApiAccess.READ_ONLY },
  { label: "Read-write: also create, hold and clear", value: ApiAccess.READ_WRITE },
];

const ApiKeyForm: React.FC<ApiKeyFormProps> = ({ onCreated }) => {
  const { control, handleSubmit, setError } = useForm({
    resolver: zodResolver(apiKeySchema),
    defaultValues: { name: "", access: ApiAccess.READ_ONLY },
  });

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: (response) => onCreated(response.data),
  });

  const submit = handleSubmit((values) => {
    mutate({ endpoint: "apiKey.create", data: values });
  });

  return (
    <form onSubmit={submit} className="space-y-7 w-full p-2">
      <Input
        name="name"
        label="Name"
        placeholder="The partner that will use it"
        control={control}
        required
      />

      <Select name="access" label="Access" control={control} options={ACCESS_OPTIONS} required />

      <div className="flex justify-end">
        <Button type="submit" icon="save" label="Create" loading={isPending} />
      </div>
    </form>
  );
};

export default ApiKeyForm;
