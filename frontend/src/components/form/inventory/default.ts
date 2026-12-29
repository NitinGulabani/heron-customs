import { InventoryType } from "@/enums/inventory";

const defaultInventoryItem = {
  itemId: null,
  qty: 1,
  price: 0,
  type: InventoryType.IN,
};

const defaultInventory = {
  inventory: [defaultInventoryItem],
};

export { defaultInventory, defaultInventoryItem };
