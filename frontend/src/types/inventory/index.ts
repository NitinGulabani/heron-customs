import { InventoryType as InventoryTypeEnum } from "@/enums/inventory";
import { ItemType } from "../item";

type InventoryType = {
  id: number;

  item: ItemType;

  qty: number;

  price: number;

  type: InventoryTypeEnum;

  createdAt: Date;

  updatedAt: Date;
};

export type { InventoryType };
