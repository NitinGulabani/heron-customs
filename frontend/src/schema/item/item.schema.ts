import { z } from "zod";

import { pattern } from "@/lib/pattern";
import { uploadSchema } from "../shared";

const { barcode, hsnCode, sku } = pattern.item;

/*
|--------------------------------------------------------------------------
| Base
|--------------------------------------------------------------------------
*/

const baseSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Item name is required")
      .max(255, "Item name cannot exceed 255 characters"),

    description: z
      .string()
      .trim()
      .max(1000, "Description cannot exceed 1000 characters")
      .nullable()
      .optional(),

    sku: z
      .string()
      .trim()
      .regex(sku, "Invalid SKU format")
      .max(100, "SKU cannot exceed 100 characters")
      .nullable()
      .optional(),

    barcode: z
      .string()
      .trim()
      .regex(barcode, "Barcode must contain only numbers")
      .max(100, "Barcode cannot exceed 100 characters")
      .nullable()
      .optional(),

    hsnCode: z
      .string()
      .trim()
      .regex(hsnCode, "HSN code must contain only numbers")
      .max(20, "HSN code cannot exceed 20 characters")
      .nullable()
      .optional(),

    images: z.array(uploadSchema).nullable().optional(),

    thumbnailId: z.coerce.number().int().nullable().optional(),

    price: z.coerce.number().nonnegative("Price cannot be negative"),

    minimumStock: z.coerce
      .number()
      .positive("Minimum stock must be greater than zero")
      .nullable()
      .optional(),

    unitId: z.coerce.number().int().positive().nullable().optional(),

    isActive: z.boolean().optional(),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| Thumbnail Validation
|--------------------------------------------------------------------------
*/

const thumbnailValidation = <T extends z.ZodTypeAny>(schema: T) =>
  schema.superRefine((data: any, ctx) => {
    if (!data.thumbnailId) {
      return;
    }

    if (!data.images?.some((image: any) => image.id === data.thumbnailId)) {
      ctx.addIssue({
        code: "custom",
        path: ["thumbnailId"],
        message: "Thumbnail must be one of the selected images",
      });
    }
  });

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

const createSchema = thumbnailValidation(baseSchema);

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

const updateSchema = thumbnailValidation(baseSchema.partial().strict());

export { createSchema, updateSchema };
