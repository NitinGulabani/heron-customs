import dayjs from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/ui/button";
import { Calendar, InputError, Select } from "@/ui/input";

import { useApi, useApiMutation } from "@/hooks";
import { uploadSchema } from "@/schema/declaration";
import { toOptions } from "@/lib/formatter";

const DeclarationUploadForm = ({ close }: { close: () => void }) => {
  const importerQuery = useApi({ endpoint: "importer.options" });
  const portQuery = useApi({ endpoint: "port.options" });

  const { control, handleSubmit, setError } = useForm({
    resolver: zodResolver(uploadSchema),
  });

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: close,
  });

  const submit = handleSubmit(({ file, importerId, portId, arrivalDate }) => {
    const form = new FormData();
    form.set("importerId", String(importerId));
    form.set("portId", String(portId));
    form.set("arrivalDate", dayjs(arrivalDate).format("YYYY-MM-DD"));
    form.set("file", file);

    mutate({ endpoint: "declaration.create", data: form });
  });

  return (
    <form onSubmit={submit} className="space-y-7 w-full p-2">
      <Controller
        name="file"
        control={control}
        render={({ field, fieldState }) => (
          <div className="relative space-y-1">
            <label htmlFor="invoice-file" className="text-sm font-medium">
              Commercial invoice (PDF, up to 10 MB) *
            </label>
            <input
              id="invoice-file"
              type="file"
              accept="application/pdf,.pdf"
              ref={field.ref}
              onBlur={field.onBlur}
              onChange={(event) => field.onChange(event.target.files?.[0])}
              className="block w-full rounded-md border border-border p-2 text-sm"
            />
            {fieldState.error && <InputError error={fieldState.error} />}
          </div>
        )}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Select
          name="importerId"
          label="Importer"
          placeholder="Select importer"
          control={control}
          options={toOptions(importerQuery.data)}
          loading={importerQuery.isLoading}
          searchable
          required
        />

        <Select
          name="portId"
          label="Port of entry"
          placeholder="Select port"
          control={control}
          options={toOptions(portQuery.data)}
          loading={portQuery.isLoading}
          searchable
          required
        />
      </div>

      <Calendar name="arrivalDate" label="Expected arrival" control={control} required />

      <div className="flex justify-end">
        <Button type="submit" icon="upload" label="Upload" loading={isPending} />
      </div>
    </form>
  );
};

export default DeclarationUploadForm;
