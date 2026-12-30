import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/ui/button";
import { Input, Select } from "@/ui/input";

import { useApiMutation } from "@/hooks";
import { settingSchema } from "@/schema/master";
import { currencyOptions, timezoneOptions } from "@/lib/formatter";
import { SettingType } from "@/types/master";

const SettingForm = ({ data }: { data: SettingType }) => {
  const timezones = useMemo(() => timezoneOptions(data.timezone), [data.timezone]);
  const currencies = useMemo(currencyOptions, []);

  const { control, handleSubmit, setError } = useForm({
    resolver: zodResolver(settingSchema),
    defaultValues: {
      timezone: data.timezone,
      baseCurrency: data.baseCurrency,
      lodgementLeadDays: String(data.lodgementLeadDays),
    },
  });

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    // auth.me carries the timezone that deadlines are shown in
    invalidate: ["auth.me", "declaration.list", "declaration.detail"],
  });

  const submit = handleSubmit((values) => {
    mutate({
      endpoint: "setting.update",
      data: { ...values, lodgementLeadDays: Number(values.lodgementLeadDays) },
    });
  });

  return (
    <form onSubmit={submit} className="space-y-7 w-full max-w-2xl p-2">
      <Select
        name="timezone"
        label="Timezone"
        control={control}
        options={timezones}
        searchable
        required
      />

      <Select
        name="baseCurrency"
        label="Base currency"
        control={control}
        options={currencies}
        searchable
        required
      />

      <Input
        name="lodgementLeadDays"
        label="Working days before arrival for the lodgement deadline"
        placeholder="1"
        control={control}
        required
      />

      <p className="text-sm text-muted-foreground">
        Changing the working days updates the deadline of every declaration that is not
        lodged yet.
      </p>

      <div className="flex justify-end">
        <Button type="submit" icon="save" label="Save" loading={isPending} />
      </div>
    </form>
  );
};

export default SettingForm;
