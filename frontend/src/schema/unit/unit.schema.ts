import { z } from "zod";

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

const createSchema = z
  .object({
    name: z.string().trim().min(1, "Unit name is required").max(100, "Unit name cannot exceed 100 characters"),

    code: z.string().trim().min(1, "Unit code is required").max(20, "Unit code cannot exceed 20 characters"),

    nicUnitCode: z.string().trim().max(20, "NIC unit code cannot exceed 20 characters").nullable().optional(),

    description: z.string().trim().max(500, "Unit description cannot exceed 500 characters").nullable().optional(),

    isActive: z.boolean().optional(),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

const updateSchema = createSchema.partial().strict();

export { createSchema, updateSchema };
