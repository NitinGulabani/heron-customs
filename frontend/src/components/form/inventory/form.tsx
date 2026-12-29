"use client";

import { Button } from "@/ui";

import { Option } from "@/ui/input";

import { useApi, useApiMutation } from "@/hooks";

import { SortableTable } from "@/components/toolkit";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { createSchema } from "@/schema/inventory";

import { defaultInventory } from "./default";

import { InventoryFormProps, InventoryFormType } from "./type";
import { ItemType } from "@/types/item";
import InventoryItem from "./item";

const InventoryForm: React.FC<InventoryFormProps> = ({ close }) => {
  /*
  |--------------------------------------------------------------------------
  | Item Options
  |--------------------------------------------------------------------------
  */

  const { data: items = [], isLoading: itemsLoading } = useApi({
    endpoint: "item.list",
  });

  const itemOptions = (items ?? [])?.map((item: ItemType) => ({
    label: item.name,
    value: String(item.id),
    data: item,
  }));

  /*
  |--------------------------------------------------------------------------
  | Form
  |--------------------------------------------------------------------------
  */

  const form = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: defaultInventory,
  });

  const {
    control,
    handleSubmit,
    setError,
    reset,
    formState: { isSubmitting },
  } = form;

  const inventory = useWatch({
    control,
    name: "inventory",
  });

  console.log("inventory", inventory);
  /*
  |--------------------------------------------------------------------------
  | Mutation
  |--------------------------------------------------------------------------
  */

  const { mutate, isPending } = useApiMutation({
    validateHandler: setError,
    success: close,
  });

  /*
  |--------------------------------------------------------------------------
  | Submit
  |--------------------------------------------------------------------------
  */

  const onSubmit = handleSubmit((formData: InventoryFormType) => {
    mutate({
      endpoint: "inventory.create",
      data: formData,
    });
  });

  const filteredOptions = (index: number) => {
    const currentItemId = inventory?.[index]?.itemId;

    const selectedItemIds = new Set(
      (inventory ?? [])
        .map((row: InventoryFormType["inventory"][number]) =>
          Number(row?.itemId),
        )
        .filter((id: number) => id > 0),
    );

    return itemOptions.filter((option: Option) => {
      const optionId = Number(option.value);

      if (optionId === Number(currentItemId)) {
        return true;
      }

      return !selectedItemIds.has(optionId);
    });
  };
  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <form onSubmit={onSubmit} className="w-full space-y-4 p-2">
      <SortableTable
        columns={["Item", "Quantity", "Price"]}
        sortableProps={{
          name: "inventory",
          label: "",
          control,
          schema: defaultInventory,
          dragPosition: "start",
          deletePosition: "end",
          emptyMessage: "No inventory items available",
        }}
        render={({ name, index, control }) => (
          <InventoryItem
            name={name}
            index={index}
            control={control}
            options={filteredOptions(index)}
            loading={itemsLoading}
          />
        )}
      />

      <div className="flex items-center justify-end gap-2 border-t border-border py-2">
        <Button
          type="button"
          icon="undo"
          label="Reset"
          onClick={() => reset([defaultInventory])}
        />

        <Button
          type="submit"
          icon="save"
          label="Save"
          loading={isSubmitting || isPending}
        />
      </div>
    </form>
  );
};

export default InventoryForm;
