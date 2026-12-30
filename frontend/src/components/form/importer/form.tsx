import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/ui/button";
import { Input, Select } from "@/ui/input";

import { useApiMutation } from "@/hooks";
import { importerSchema, importerUpdateSchema } from "@/schema/master";
import { countryOptions } from "@/lib/formatter";

import { ImporterFormProps } from "./type";

const ImporterForm: React.FC<ImporterFormProps> = ({ data, close }) => {
  const countries = useMemo(countryOptions, []);

  const { control, handleSubmit, setError } = useForm({
    resolver: zodResolver(data ? importerUpdateSchema : importerSchema),
    defaultValues: {
      name: data?.name ?? "",
      country: data?.country ?? "",
      taxNumber: data?.taxNumber ?? "",
    },
  });

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: close,
  });

  const submit = handleSubmit((values) => {
    mutate({
      endpoint: data ? "importer.update" : "importer.create",
      data: values,
      params: data ? { id: data.id } : null,
    });
  });

  return (
    <form onSubmit={submit} className="space-y-7 w-full p-2">
      <Input name="name" label="Name" placeholder="Company name" control={control} required />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Select
          name="country"
          label="Country"
          placeholder="Select country"
          control={control}
          options={countries}
          searchable
          required
        />

        <Input
          name="taxNumber"
          label={data ? "Tax number (blank keeps saved)" : "Tax number"}
          placeholder="Tax number"
          control={control}
          required={!data}
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" icon="save" label="Save" loading={isPending} />
      </div>
    </form>
  );
};

export default ImporterForm;
