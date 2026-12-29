"use client";

import { Input, Select } from "@/ui/input";

import { InventoryItemProps } from "./type";
import { ItemOption, ItemValue } from "./template";
import { InputVariant } from "@/ui/input/base";

const InventoryItem = ({
  name,
  index,
  control,
  options = [],
  loading = false,
}: InventoryItemProps) => {
  const fieldName = `${name}.${index}`;

  return (
    <>
      <td className="w-1/2">
        <Select
          name={`${fieldName}.itemId`}
          placeholder={loading ? "Loading items..." : "Select item"}
          control={control}
          options={options}
          renderOption={ItemOption}
          renderValue={ItemValue}
          required
          disabled={loading}
          variant={InputVariant.NORMAL}
        />
      </td>

      <td>
        <Input
          name={`${fieldName}.qty`}
          placeholder="Quantity"
          type="number"
          control={control}
          variant={InputVariant.NORMAL}
          required
        />
      </td>

      <td>
        <Input
          name={`${fieldName}.price`}
          placeholder="Price"
          type="number"
          control={control}
          variant={InputVariant.NORMAL}
          required
        />
      </td>
    </>
  );
};

export default InventoryItem;
