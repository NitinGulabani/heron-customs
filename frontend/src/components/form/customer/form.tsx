"use client";

import { Button } from "@/ui/button";
import { AddressInput, Input, PhoneInput, Switch, Textarea } from "@/ui/input";

import { FormAction } from "@/enums/module";
import { CustomerFormProps, CustomerFormType } from "./type";
import { defaultCustomer } from "./default";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useApiMutation, useRedirect } from "@/hooks";
import { createSchema, updateSchema } from "@/schema/customer";
import { formatAddress, parsePhone } from "@/lib/formatter";

const { CREATE, UPDATE } = FormAction;

const CustomerForm: React.FC<CustomerFormProps> = ({
  action = CREATE,
  data,
  close,
}) => {
  const { redirect } = useRedirect();

  const schema = {
    [CREATE]: createSchema,
    [UPDATE]: updateSchema,
  };

  const endpoint = {
    [CREATE]: "customer.create",
    [UPDATE]: "customer.update",
  };

  const values: CustomerFormType = {
    ...defaultCustomer,
    name: data?.name ?? "",
    companyName: data?.companyName ?? "",
    email: data?.email ?? null,
    phone: parsePhone(data?.phone) ?? defaultCustomer.phone,
    businessLabel: data?.businessLabel ?? "",
    businessNumber: data?.businessNumber ?? "",
    notes: data?.notes ?? "",
    billingAddress:
      formatAddress(data?.billingAddress) ?? defaultCustomer.billingAddress,
    shippingAddress:
      formatAddress(data?.shippingAddress) ?? defaultCustomer.shippingAddress,
    isActive: data?.isActive ?? defaultCustomer.isActive,
  };

  const { control, handleSubmit, setError, reset } = useForm({
    resolver: zodResolver(schema[action]),
    defaultValues: values,
  });

  const handleSuccess = () => {
    if (close) {
      close();
      return;
    }

    redirect("customer.list");
  };

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: handleSuccess,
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
    <form onSubmit={submit} className="w-full space-y-4">
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
        <Input
          name="name"
          label="Name"
          placeholder="Customer name"
          control={control}
          required
        />

        <Input
          name="companyName"
          label="Company Name"
          placeholder="Company name"
          control={control}
        />

        <Input
          name="email"
          label="Email"
          placeholder="Email address"
          control={control}
        />

        <PhoneInput
          name="phone"
          label="Phone"
          placeholder="Phone number"
          control={control}
          required
        />

        <Input
          name="businessLabel"
          label="Tax Type"
          placeholder="Tax type"
          control={control}
        />

        <Input
          name="businessNumber"
          label="Tax Number"
          placeholder="Tax number"
          control={control}
        />
      </div>
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
        <AddressInput
          name="billingAddress"
          label="Billing Address"
          control={control}
        />

        <AddressInput
          name="shippingAddress"
          label="Shipping Address"
          control={control}
        />
      </div>

      <Textarea
        name="notes"
        label="Notes"
        placeholder="Customer notes"
        control={control}
        length={1000}
        rows={4}
      />

      <div className="flex items-center justify-end gap-2">
        <Switch name="isActive" control={control} label="Active" />
        <div className="flex items-center justify-end gap-2">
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

export default CustomerForm;
