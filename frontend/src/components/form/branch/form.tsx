"use client";

import { Button } from "@/ui/button";
import { Input, Select, Switch, PhoneInput, AddressInput } from "@/ui/input";
import { Upload } from "@/ui/dynamic";

import { FormAction } from "@/enums/module";
import { UploadPurpose } from "@/enums/upload";
import { BranchFormProps, BranchFormType } from "./type";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useApi, useApiEffect, useApiMutation, useRedirect } from "@/hooks";
import { createSchema, updateSchema } from "@/schema/branch";

import { useMemo, useRef, useState } from "react";
import { Option } from "@/ui/input";
import { CompanyType } from "@/types/company";
import {
  formatAddress,
  parsePhone,
  parseUpload,
  toOptions,
} from "@/lib/formatter";
import { CURRENCY, DATE_FORMAT } from "@/constants";
import { defaultBranch } from "./default";
import AccountInput from "./account";

import { UploadRef } from "@/ui/type";
import { useUser } from "@/stores/user";

const { CREATE, UPDATE } = FormAction;

const BranchForm: React.FC<BranchFormProps> = ({
  action = CREATE,
  data,
  close,
}) => {
  const { redirect } = useRedirect();

  const { user } = useUser();
  const currencyOptions = useMemo(
    () => toOptions(CURRENCY, { capitalize: false, reverse: true }),
    [],
  );

  const dateFormatOptions = useMemo(
    () => toOptions(DATE_FORMAT, { capitalize: false }),
    [],
  );

  const [companyOptions, setCompanyOptions] = useState<Option[]>([]);

  const signatureUploadRef = useRef<UploadRef>(null);
  const qrUploadRef = useRef<UploadRef>(null);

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
    [CREATE]: "branch.create",
    [UPDATE]: "branch.update",
  };

  const handleBranchSuccess = () => {
    if (close) {
      close();
      return;
    }
    redirect("branch");
  };

  /*
  |--------------------------------------------------------------------------
  | Values
  |--------------------------------------------------------------------------
  */
  const values: BranchFormType = {
    companyId: data?.company?.id ?? user?.companyId,

    name: data?.name ?? "",
    email: data?.email ?? "",

    phone: data?.phone ? parsePhone(data?.phone) : defaultBranch.phone,

    address: formatAddress(data?.address) ?? defaultBranch.address,

    account: data?.account
      ? {
          ...data?.account,
          qrUpload: parseUpload(data?.account?.qrUpload) ?? null,
        }
      : defaultBranch.account,

    signatureUpload: parseUpload(data?.signatureUpload) ?? null,
    dateFormat: data?.dateFormat ?? "DD-MM-YYYY",
    currency: data?.currency ?? "INR",

    isMain: data?.isMain ?? false,
    isCurrent: data?.isCurrent ?? false,
    isActive: data?.isActive ?? true,
  };

  /*
  |--------------------------------------------------------------------------
  | Form
  |--------------------------------------------------------------------------
  */

  const {
    control,
    handleSubmit,
    setError,
    reset,
    getValues,
    formState: { isSubmitting, errors },
  } = useForm({
    resolver: zodResolver(schema[action]),
    defaultValues: values,
  });

  /*
  |--------------------------------------------------------------------------
  | Company
  |--------------------------------------------------------------------------
  */

  const companyQuery = useApi({
    endpoint: "company.list",
    query: {
      limit: 100,
    },
  });

  useApiEffect(companyQuery, {
    onSuccess: (items: CompanyType[]) => {
      setCompanyOptions(
        (items ?? []).map((item) => ({
          label: item.name,
          value: item.id,
        })),
      );
    },
  });

  /*
  |--------------------------------------------------------------------------
  | Mutation
  |--------------------------------------------------------------------------
  */

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: handleBranchSuccess,
  });

  /*
  |--------------------------------------------------------------------------
  | Submit
  |--------------------------------------------------------------------------
  */

  const onSubmit = handleSubmit(async () => {
    await Promise.all([
      signatureUploadRef.current?.upload(),
      qrUploadRef.current?.upload(),
    ]);

    const formData = getValues();

    const parsed = schema[action].parse(formData);

    const { signatureUpload, account, ...payload } = parsed;

    const { qrUpload, ...accountPayload } = account ?? {};

    mutate({
      endpoint: endpoint[action],
      data: {
        ...payload,

        signatureUploadId: signatureUpload?.id,

        account: {
          ...accountPayload,
          qrUploadId: qrUpload?.id,
        },
      },

      ...(action === UPDATE
        ? {
            params: {
              id: String(data?.id),
            },
          }
        : {}),
    });
  });

  console.log("errors", errors);
  console.log("formData", getValues());
  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <form onSubmit={onSubmit} className="w-full space-y-7">
      {/* Company + Basic Information */}
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-5">
        {/* <Select name="companyId" label="Company" placeholder="Select company" control={control} options={companyOptions} required /> */}

        <Input
          name="name"
          label="Name"
          placeholder="Branch name"
          control={control}
          required
          className="md:col-span-2 xl:col-span-1"
        />

        <Input
          name="email"
          label="Email"
          placeholder="Branch email"
          control={control}
        />

        <PhoneInput
          name="phone"
          label="Phone"
          placeholder="Phone number"
          control={control}
        />
        <Select
          name="currency"
          label="Currency"
          placeholder="Select Currency"
          options={currencyOptions}
          control={control}
        />
        <Select
          name="dateFormat"
          label="Date Format"
          placeholder="Select Date Format"
          options={dateFormatOptions}
          control={control}
        />
      </div>

      {/* Currency + Date Format */}
      {/* <div className="grid grid-cols-1 gap-2 md:grid-cols-2"></div> */}

      {/* Address + Account */}
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        <AddressInput name="address" control={control} label="Branch Address" />

        <AccountInput name="account" control={control} label="Account" />
      </div>

      {/* Uploads */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* QR Code */}
        <div className="flex min-h-40 flex-col p-2 items-center justify-center gap-1 rounded-sm border border-neutral-600/30 transition-colors hover:border-primary">
          <Upload
            name="account.qrUpload"
            ref={qrUploadRef}
            control={control}
            target={UploadPurpose.ACCOUNT_QR}
          />

          <div className="flex flex-col text-center">
            <p className="text-sm font-medium text-secondary dark:text-primary">
              Account QR Code
            </p>

            <p className="text-xs text-muted-foreground">
              Upload your account QR code
            </p>
          </div>
        </div>

        {/* Signature */}
        <div className="flex min-h-40 flex-col items-center justify-center gap-1 rounded-sm border border-neutral-600/30 transition-colors hover:border-primary">
          <Upload
            name="signatureUpload"
            ref={signatureUploadRef}
            control={control}
            target={UploadPurpose.BRANCH_SIGNATURE}
          />

          <div className="flex flex-col text-center">
            <p className="text-sm font-medium text-secondary dark:text-primary">
              Authorized Signature
            </p>

            <p className="text-xs text-muted-foreground">
              Upload your authorized signature
            </p>
          </div>
        </div>
      </div>
      {/* Actions */}
      <div className="mt-3 flex w-full items-center gap-4 justify-between">
        <Switch name="isActive" label="Active" control={control} />

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            icon="undo"
            label="Reset"
            onClick={() => reset(values)}
          />

          <Button
            type="submit"
            icon="save"
            label="Save"
            loading={isSubmitting || isPending}
          />
        </div>
      </div>
    </form>
  );
};

export default BranchForm;
