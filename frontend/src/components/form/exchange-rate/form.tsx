import { useMemo } from "react";
import dayjs from "dayjs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/ui/button";
import { Calendar, Input, Select } from "@/ui/input";

import { useApiMutation } from "@/hooks";
import { exchangeRateSchema } from "@/schema/master";
import { currencyOptions } from "@/lib/formatter";

import { ExchangeRateFormProps } from "./type";

const ExchangeRateForm: React.FC<ExchangeRateFormProps> = ({ data, close }) => {
  const currencies = useMemo(currencyOptions, []);

  const { control, handleSubmit, setError } = useForm({
    resolver: zodResolver(exchangeRateSchema),
    defaultValues: {
      currency: data?.currency ?? "",
      month: dayjs(data ? `${data.month}-01` : undefined).startOf("month").toDate(),
      rate: data?.rate ?? "",
    },
  });

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: close,
  });

  const submit = handleSubmit(({ currency, month, rate }) => {
    if (data) {
      mutate({ endpoint: "exchangeRate.update", data: { rate }, params: { id: data.id } });
      return;
    }

    mutate({
      endpoint: "exchangeRate.create",
      data: { currency, month: dayjs(month).format("YYYY-MM"), rate },
    });
  });

  return (
    <form onSubmit={submit} className="space-y-7 w-full p-2">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Select
          name="currency"
          label="Currency"
          placeholder="Select currency"
          control={control}
          options={currencies}
          disabled={Boolean(data)}
          searchable
          required
        />

        <Calendar
          name="month"
          label="Month"
          mode="month"
          control={control}
          disabled={Boolean(data)}
          required
        />
      </div>

      <Input
        name="rate"
        label="Value of 1 unit in your base currency"
        placeholder="0.8612"
        control={control}
        required
      />

      <div className="flex justify-end">
        <Button type="submit" icon="save" label="Save" loading={isPending} />
      </div>
    </form>
  );
};

export default ExchangeRateForm;
