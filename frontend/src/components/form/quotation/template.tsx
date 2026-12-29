"use client";

import { useController } from "react-hook-form";

import { Mode } from "@/enums/payment";

import { Button, Icon, Image } from "@/ui";
import { Select } from "@/ui/input";

import { DiscountInput } from "@/components/toolkit";

import { QuotationItemsHeaderProps } from "./type";
import { CustomerType } from "@/types/customer";
import { Option } from "@/ui/input";
import { ItemType } from "@/types/item";

const QuotationItemsHeader = ({
  control,
  modeName,
  taxOptions = [],
  addable = true,
  onAdd,
  label = "Items",
}: QuotationItemsHeaderProps) => {
  const { field } = useController({
    name: modeName as never,
    control,
  });

  const mode = field.value;

  const isOverallMode = mode === Mode.OVERALL;

  const modeButtonClass = (active: boolean) =>
    [
      "h-8 rounded-md px-3 text-sm font-medium transition-colors",
      active
        ? "bg-primary text-primary-foreground shadow-sm"
        : "text-muted-foreground hover:text-foreground",
    ].join(" ");

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-secondary/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm font-semibold text-foreground">{label}</h3>

          <p className="text-xs text-muted-foreground">
            {isOverallMode
              ? "Discount and tax apply once to the quotation total."
              : "Discount and tax apply separately on each item."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Calculation mode"
            className="inline-flex h-10 items-center rounded-md border border-border bg-background p-1"
          >
            <button
              type="button"
              onClick={() => field.onChange(Mode.OVERALL)}
              className={modeButtonClass(mode === Mode.OVERALL)}
            >
              Overall
            </button>

            <button
              type="button"
              onClick={() => field.onChange(Mode.PER_ITEM)}
              className={modeButtonClass(mode === Mode.PER_ITEM)}
            >
              Per item
            </button>
          </div>

          {addable && (
            <Button
              type="button"
              icon="add"
              label="Add"
              title="Add Item"
              size="sm"
              onClick={onAdd}
            />
          )}
        </div>
      </div>

      {isOverallMode && (
        <div className="flex flex-wrap items-end gap-3 border-t border-border pt-4">
          <div className="w-full sm:w-28">
            <DiscountInput name="discount" control={control} label="Discount" />
          </div>

          <div className="w-full sm:w-36">
            <Select
              name="taxValue"
              label="Tax"
              placeholder="No tax"
              control={control}
              options={taxOptions}
              clearable
              autoSelect={false}
            />
          </div>
        </div>
      )}
    </div>
  );
};

const CustomerOption = ({ customer }: { customer?: CustomerType }) => {
  if (!customer) return null;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-1">
      <div className="truncate text-sm font-medium">
        {customer.name}

        {customer.companyName && (
          <span className="ml-1 font-normal opacity-60">
            — {customer.companyName}
          </span>
        )}
      </div>

      {(customer.email || customer.phone) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs opacity-60">
          {customer.email && (
            <span className="flex items-center gap-1.5">
              <Icon icon="mail" className="size-3.5 shrink-0" />
              <span className="truncate">{customer.email}</span>
            </span>
          )}

          {customer.phone && (
            <span className="flex items-center gap-1.5">
              <Icon icon="phone" className="size-3.5 shrink-0" />
              <span>{customer.phone}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

const CustomerValue = ({ customer }: { customer?: CustomerType }) => {
  if (!customer) {
    return <span className="text-muted-foreground">Select customer</span>;
  }

  return (
    <span className="truncate">
      {customer.name}
      {customer.companyName && (
        <span className="ml-1 opacity-60">— {customer.companyName}</span>
      )}
    </span>
  );
};

const ItemOption = (option: Option) => {
  const item = option.data as ItemType | undefined;

  if (!item) {
    return option.label ?? "";
  }

  return (
    <div className="flex min-w-0 items-center gap-3 py-1">
      <div className="size-10 shrink-0 overflow-hidden rounded-md">
        <Image
          src={item.thumbnail?.url ?? ""}
          alt={item.name ?? ""}
          className="size-full object-cover"
          radius="xs"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">
          {item.name}(₹{Number(item.price ?? 0).toFixed(2)})
        </div>

        <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
          {item.sku && <span>SKU: {item.sku}</span>}

          {item?.unit?.code && <span>Unit: {item.unit.code}</span>}

          {item.hsnCode && <span>HSN: {item.hsnCode}</span>}
        </div>
      </div>
    </div>
  );
};

const ItemValue = (option?: Option) => {
  if (!option) {
    return <span className="text-muted-foreground">Select item</span>;
  }
  return <span className="truncate">{option?.label}</span>;
};

export {
  CustomerOption,
  CustomerValue,
  QuotationItemsHeader,
  ItemOption,
  ItemValue,
};
