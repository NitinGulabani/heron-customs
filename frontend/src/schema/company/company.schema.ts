import { z } from "zod";
import { uploadSchema } from "../shared";

/*
|--------------------------------------------------------------------------
| Tax
|--------------------------------------------------------------------------
*/
const taxSchema = z
  .object({
    id: z.coerce.number().int().positive().optional(),

    name: z.string().trim().min(1, "Tax name is required").max(100, "Tax name cannot exceed 100 characters"),

    taxRate: z.coerce.number().min(0, "Tax rate cannot be negative").max(100, "Tax rate cannot exceed 100"),

    isActive: z.boolean().optional(),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

const createSchema = z
  .object({
    name: z.string().trim().min(1, "Company name is required").max(255, "Company name cannot exceed 255 characters"),
    brandName: z.string().trim().max(255, "Company name cannot exceed 255 characters").nullable().optional(),

    businessLabel: z.string().trim().max(100, "Tax type cannot exceed 100 characters").nullable().optional(),

    businessNumber: z.string().trim().max(100, "Tax number cannot exceed 100 characters").nullable().optional(),

    isActive: z.boolean().optional(),

    taxes: z.array(taxSchema).optional(),

    companyLogo: uploadSchema.nullable().optional(),
  })
  .strip();

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

const updateSchema = createSchema.partial().strip();

export { createSchema, updateSchema, taxSchema };
