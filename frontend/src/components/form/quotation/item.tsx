"use client";

import { useEffect, useRef } from "react";

import { useWatch } from "react-hook-form";

import { Input, Select } from "@/ui/input";

import { TextEditor } from "@/ui/editor";

import { Upload } from "@/ui/dynamic";

import { QuotationItemProps } from "./type";

import { CostType, DiscountType, Mode } from "@/enums/payment";

import { UploadPurpose } from "@/enums/upload";

import { CostInput, DiscountInput } from "@/components/toolkit";

import { ImageTemplate } from "@/components/template";
import { calculate } from "@/lib/helper";
import { ItemOption, ItemValue } from "./template";
import { ItemType } from "@/types/item";

const QuotationItem = ({
  onUploadRef,
  onAddItem,
  name,
  index,
  control,
  reset,
  getValues,
  items = [],
  taxOptions = [],
}: QuotationItemProps) => {
  const fieldName = `${name}.${index}`;

  /*
   * --------------------------------------------------------------------------
   * Watched values
   * --------------------------------------------------------------------------
   */

  const mode = useWatch({
    control,
    name: "mode",
  });

  const itemId = useWatch({
    control,
    name: `${fieldName}.itemId`,
  });

  const quantity = useWatch({
    control,
    name: `${fieldName}.quantity`,
  });

  const discount = useWatch({
    control,
    name: `${fieldName}.discount`,
  });

  const taxValue = useWatch({
    control,
    name: `${fieldName}.taxValue`,
  });

  const itemCost = useWatch({
    control,
    name: `${fieldName}.itemCost`,
  });

  /*
   * --------------------------------------------------------------------------
   * Selected item
   * --------------------------------------------------------------------------
   */

  const previousItemId = useRef<typeof itemId>(undefined);

  const selectedItem = items.find(
    (option) => Number(option.value) === Number(itemId),
  )?.data as ItemType | undefined;

  /*
   * --------------------------------------------------------------------------
   * Item snapshot
   * --------------------------------------------------------------------------
   */

  useEffect(() => {
    if (itemId == null) {
      return;
    }

    const previous = previousItemId.current;

    // First hydrate on edit/create — keep saved line values (incl. uploads).
    if (previous === undefined) {
      previousItemId.current = itemId;
      return;
    }

    if (Number(previous) === Number(itemId)) {
      return;
    }

    if (!selectedItem) {
      return;
    }

    previousItemId.current = itemId;

    const formValues = getValues();
    const updatedItems = [...(formValues.items ?? [])];

    updatedItems[index] = {
      ...updatedItems[index],

      itemId: Number(selectedItem.id),

      name: selectedItem.name ?? "",

      description: selectedItem.description ?? "",

      hsnCode: selectedItem.hsnCode ?? "",

      sku: selectedItem.sku ?? "",

      unitCode: selectedItem.unit?.code ?? "",

      unitId: selectedItem.unitId ? Number(selectedItem.unitId) : null,

      quantity: 0,

      itemCost: {
        type: CostType.SELLING,
        cost: Number(selectedItem.price ?? 0),
      },

      discount: {
        type: DiscountType.PERCENTAGE,
        amount: null,
      },

      taxCode: null,

      taxValue: null,

      thumbnailUpload: selectedItem.thumbnail
        ? {
            id: Number(selectedItem.thumbnail.id),
            url: selectedItem.thumbnail.url ?? "",
            originalName: selectedItem.thumbnail.originalName ?? "",
          }
        : null,
    };

    reset({
      ...formValues,
      items: updatedItems,
    });
  }, [selectedItem, itemId, index, getValues, reset]);

  /*
   * --------------------------------------------------------------------------
   * Total
   * --------------------------------------------------------------------------
   */

  const total = calculate("itemTotal", {
    items: [
      {
        quantity,
        cost: itemCost?.cost,
        discount,
        taxValue,
      },
    ],
    mode,
  });

  const currentStock = Number(selectedItem?.currentStock ?? 0);
  const requestedQuantity = Number(quantity);

  const availableQty = calculate("availableQty", {
    currentStock: selectedItem?.currentStock,
    holdStock: selectedItem?.holdStock ?? 0,
  });

  const stockSuggestion =
    quantity != null &&
    quantity !== "" &&
    Number.isFinite(requestedQuantity) &&
    requestedQuantity > availableQty
      ? `Only ${availableQty} ${selectedItem?.unit?.code ?? ""} available in stock.`
      : null;
  /*
   * --------------------------------------------------------------------------
   * Render
   * --------------------------------------------------------------------------
   */

  return (
    <div className="flex flex-col gap-4">
      {/* ------------------------------------------------------------------ */}
      {/* Item + Pricing                                                     */}
      {/* ------------------------------------------------------------------ */}

      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="min-w-0 flex-1">
          <Select
            name={`${fieldName}.itemId`}
            label="Item"
            placeholder="Select item"
            control={control}
            options={items}
            required
            addable
            addIconProps={{
              onClick: onAddItem,
            }}
            renderOption={ItemOption}
            renderValue={ItemValue}
          />
        </div>

        <div className="w-full md:w-[80px] md:shrink-0">
          <Input
            name={`${fieldName}.unitCode`}
            label="Unit"
            placeholder="Unit"
            control={control}
            disabled
          />
        </div>

        <div className="w-full md:w-[150px] md:shrink-0">
          <CostInput
            name={`${fieldName}.itemCost`}
            control={control}
            item={selectedItem}
          />
        </div>

        <div className="w-full md:w-[90px] md:shrink-0">
          <Input
            suggest={
              stockSuggestion
                ? {
                    message: stockSuggestion,
                    variant: "warning",
                  }
                : undefined
            }
            name={`${fieldName}.quantity`}
            label="Quantity"
            placeholder="Qty"
            control={control}
            type="number"
            required
          />
        </div>

        {mode === Mode.PER_ITEM && (
          <div className="w-full md:w-[120px] md:shrink-0">
            <DiscountInput
              name={`${fieldName}.discount`}
              control={control}
              label="Discount"
            />
          </div>
        )}

        {mode === Mode.PER_ITEM && (
          <div className="w-full md:w-[100px] md:shrink-0">
            <Select
              name={`${fieldName}.taxValue`}
              label="Tax"
              placeholder="No tax"
              control={control}
              options={taxOptions}
              clearable
              autoSelect={false}
            />
          </div>
        )}

        <div className="w-full md:w-[90px] md:shrink-0">
          <label className="mb-1.5 block text-sm font-medium">Total</label>

          <div className="flex h-10 items-center rounded-md bg-secondary/60 px-3 text-sm font-semibold dark:bg-primary/50">
            ₹{total.toFixed(2)}
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Thumbnail + Description                                           */}
      {/* ------------------------------------------------------------------ */}

      <div className="flex flex-col gap-4 md:flex-row md:items-start mt-4">
        <div className="w-full md:w-[150px]">
          <Upload
            name={`${fieldName}.thumbnailUpload`}
            control={control}
            target={UploadPurpose.QUOTATION_ITEM}
            template={ImageTemplate}
            ref={onUploadRef}
          />
        </div>

        <div className="min-w-0 flex-1">
          <TextEditor
            name={`${fieldName}.description`}
            label="Description"
            placeholder="Item description"
            control={control}
            classes="h-28"
          />
        </div>
      </div>
    </div>
  );
};

export default QuotationItem;
