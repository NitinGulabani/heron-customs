"use client";

import { useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/ui";
import { Input, Switch, Textarea } from "@/ui/input";
import { Upload } from "@/ui/dynamic";
import { UploadRef } from "@/ui/type";

import { FormAction } from "@/enums/module";
import { UploadPurpose } from "@/enums/upload";

import { useApiMutation } from "@/hooks";
import { createSchema, updateSchema } from "@/schema/company";

import { SortableTable } from "@/components/toolkit";

import CompanyTaxItem from "./item";
import { defaultCompany, defaultTax } from "./default";
import { defaultUpload } from "../default";
import { CompanyFormProps, CompanyFormType } from "./type";

import { CompanyTaxes } from "@/types/company";

const CompanyForm: React.FC<CompanyFormProps> = ({
  action = FormAction.CREATE,
  data,
  close,
}) => {
  const { CREATE, UPDATE } = FormAction;

  const uploadRef = useRef<UploadRef>(null);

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
    [CREATE]: "company.create",
    [UPDATE]: "company.update",
  };

  /*
  |--------------------------------------------------------------------------
  | Values
  |--------------------------------------------------------------------------
  */

  const values: CompanyFormType = {
    name: data?.name ?? "",
    brandName: data?.brandName ?? "",
    businessLabel: data?.businessLabel ?? "",
    businessNumber: data?.businessNumber ?? "",
    isActive: data?.isActive ?? true,

    companyLogo: data?.logoUpload
      ? {
          id: Number(data.logoUpload.id),
          url: data.logoUpload.url,
          originalName: data.logoUpload.originalName,
        }
      : defaultUpload,

    taxes:
      data?.taxes?.map((tax: CompanyTaxes) => ({
        id: tax.id,
        name: tax.name ?? "",
        taxRate: Number(tax.taxRate ?? 0),
      })) ?? defaultCompany.taxes,
  };

  /*
  |--------------------------------------------------------------------------
  | Form
  |--------------------------------------------------------------------------
  */

  const form = useForm({
    resolver: zodResolver(schema[action]),
    defaultValues: values,
  });

  const {
    control,
    handleSubmit,
    setError,
    reset,
    getValues,
    formState: { isSubmitting },
  } = form;

  /*
  |--------------------------------------------------------------------------
  | Mutation
  |--------------------------------------------------------------------------
  */

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: close,
  });

  const onSubmit = handleSubmit(async (submittedData) => {
    const uploaded = await uploadRef.current?.upload();

    if (!uploaded) {
      return;
    }
    const formData = getValues();

    const parsed = schema[action]?.parse(formData);
    const { companyLogo, ...payload } = parsed;

    mutate({
      endpoint: endpoint[action],
      data: {
        ...payload,
        logoUploadId: companyLogo?.id,
      },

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
    <FormProvider {...form}>
      <form onSubmit={onSubmit} className="w-full space-y-4 p-2">
        {/* Company information */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {/* Logo */}
          <div className="flex min-h-40 flex-col items-center justify-center gap-1 rounded-sm border border-neutral-600/30 transition-colors hover:border-primary">
            <Upload
              name="companyLogo"
              ref={uploadRef}
              control={control}
              target={UploadPurpose.COMPANY_LOGO}
            />

            <div className="flex flex-col text-center">
              <p className="text-sm font-medium text-secondary dark:text-primary">
                Company Logo
              </p>

              <p className="text-xs text-muted-foreground">
                Upload your company logo
              </p>
            </div>
          </div>

          {/* Company Information */}
          <div className="grid grid-cols-1 gap-4 md:col-span-3">
            {/* Name + Brand Name */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                name="name"
                label="Name"
                placeholder="Company name"
                control={control}
                required
              />

              <Input
                name="brandName"
                label="Brand Name"
                placeholder="Brand name"
                control={control}
              />
            </div>

            {/* Tax Type + Tax Number */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
          </div>
        </div>
        {/* Taxes */}
        <SortableTable
          columns={["Tax", "Rate"]}
          sortableProps={{
            name: "taxes",
            label: "Taxes",
            control: control,
            schema: defaultTax,
            dragPosition: "start",
            deletePosition: "end",
            emptyMessage: "No taxes available",
          }}
          render={({ name, index, control }) => (
            <CompanyTaxItem name={name} index={index} control={control} />
          )}
        />

        {/* Actions */}
        <div className="flex items-center justify-between gap-2 border-t border-border py-2">
          <Switch name="isActive" label="Active" control={control} />

          <div className="flex items-center gap-2 ">
            <Button
              type="button"
              icon="undo"
              label="Reset"
              onClick={() => reset(values)}
              radius="pill"
            />

            <Button
              type="submit"
              icon="save"
              label="Save"
              loading={isSubmitting || isPending}
              radius="pill"
            />
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default CompanyForm;
