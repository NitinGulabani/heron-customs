import { z } from "zod";

import { InventoryType } from "@/enums/inventory";

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

const itemSchema = z
  .array(
    z
      .object({
        itemId: z.coerce.number().positive("Item is required"),

        qty: z.coerce.number().positive("Quantity must be greater than 0"),

        price: z.coerce.number().nonnegative("Price cannot be negative"),

        type: z.enum(InventoryType),
      })
      .strict(),
  )
  .min(1, "At least one inventory item is required");

/*
|--------------------------------------------------------------------------
| Form
|--------------------------------------------------------------------------
*/

const createSchema = z
  .object({
    inventory: itemSchema,
  })
  .strict();

export { itemSchema, createSchema };
