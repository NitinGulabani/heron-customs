"use client";

import { Button } from "@/ui";
import { Input, Select, Switch, Textarea, Option } from "@/ui/input";

import { FormAction } from "@/enums/module";
import { ItemFormProps, ItemFormType } from "./type";

import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useApi, useApiEffect, useApiMutation, useRedirect } from "@/hooks";
import { createSchema, updateSchema } from "@/schema/item";

import { defaultItem } from "./default";

import { Upload } from "@/ui/dynamic";
import { UploadPurpose } from "@/enums/upload";

import { UnitType } from "@/types/unit";
import { useRef, useState } from "react";
import { UploadRef } from "@/ui/type";
import { TextEditor } from "@/ui/editor";

const ItemForm: React.FC<ItemFormProps> = ({
  action = FormAction.CREATE,
  data,
  close,
}) => {
  const { CREATE, UPDATE } = FormAction;
  const { redirect } = useRedirect();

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
    [CREATE]: "item.create",
    [UPDATE]: "item.update",
  };

  /*
  |--------------------------------------------------------------------------
  | Values
  |--------------------------------------------------------------------------
  */

  const values: ItemFormType = {
    name: data?.name ?? defaultItem.name,
    description: data?.description ?? defaultItem.description,
    sku: data?.sku ?? defaultItem.sku,
    barcode: data?.barcode ?? defaultItem.barcode,
    hsnCode: data?.hsnCode ?? defaultItem.hsnCode,

    images:
      data?.images?.map((image) => ({
        id: Number(image.id),
        url: image.url,
        originalName: image.originalName,
      })) ?? defaultItem.images,

    thumbnailId: data?.thumbnailId
      ? Number(data.thumbnailId)
      : defaultItem.thumbnailId,

    price: Number(data?.price ?? defaultItem.price),

    minimumStock:
      data?.minimumStock !== null && data?.minimumStock !== undefined
        ? Number(data.minimumStock)
        : defaultItem.minimumStock,

    unitId: data?.unitId ? Number(data.unitId) : defaultItem.unitId,

    isActive: data?.isActive ?? defaultItem.isActive,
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
    formState: { isSubmitting, errors },
  } = form;

  /*
  |--------------------------------------------------------------------------
  | Units
  |--------------------------------------------------------------------------
  */

  const [unitOptions, setUnitOptions] = useState<Option[]>([]);

  const unitQuery = useApi({
    endpoint: "unit.list",
    query: {
      limit: 100,
      isActive: true,
    },
  });

  useApiEffect(unitQuery, {
    onSuccess: (items: UnitType[]) => {
      setUnitOptions(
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
    success: () => {
      if (close) {
        close();
        return;
      }

      redirect("item");
    },
  });

  /*
  |--------------------------------------------------------------------------
  | Submit
  |--------------------------------------------------------------------------
  */

  const onSubmit = handleSubmit(async () => {
    const uploaded = await uploadRef.current?.upload();

    if (!uploaded) {
      return;
    }

    const formData = getValues();

    const { images, ...payload } = formData;

    mutate({
      endpoint: endpoint[action],
      data: {
        ...payload,
        images: images?.map((image) => Number(image.id)) ?? [],
        thumbnailId: formData.thumbnailId ? Number(formData.thumbnailId) : null,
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
  | Debugging
  |--------------------------------------------------------------------------
  */
  console.log("errors", errors);
  console.log("values", getValues());
  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} className="w-full space-y-4 p-2">
        <div className="w-full rounded-sm border border-neutral-600/30 p-4 transition-colors hover:border-primary">
          <Upload
            name="images"
            ref={uploadRef}
            control={control}
            thumbnail="thumbnailId"
            target={UploadPurpose.ITEM_GALLERY}
          />
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-4">
          <Input
            name="name"
            label="Name"
            placeholder="Item name"
            control={control}
            required
          />

          <Input
            name="price"
            label="Price"
            placeholder="Item price"
            type="number"
            control={control}
          />

          <Input
            name="minimumStock"
            label="Minimum Stock"
            placeholder="Minimum stock"
            type="number"
            control={control}
          />

          <Select
            name="unitId"
            label="Unit"
            placeholder="Select unit"
            control={control}
            options={unitOptions}
            autoSelect={unitOptions.length > 1}
            clearable
          />

          <Input
            name="sku"
            label="SKU"
            placeholder="Item SKU"
            control={control}
          />

          <Input
            name="barcode"
            label="Barcode"
            placeholder="Item barcode"
            control={control}
          />

          <Input
            name="hsnCode"
            label="HSN Code"
            placeholder="HSN code"
            control={control}
          />
        </div>

        <TextEditor
          name="description"
          label="Description"
          placeholder="Write down about your item..."
          control={control}
          length={1000}
        />

        <div className="flex items-center justify-between gap-2">
          <Switch name="isActive" label="Active" control={control} />

          <div className="flex items-center gap-2">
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
    </FormProvider>
  );
};

export default ItemForm;
