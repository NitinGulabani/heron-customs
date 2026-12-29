import { z } from "zod";

/*
|--------------------------------------------------------------------------
| Permission
|--------------------------------------------------------------------------
*/

const permissionSchema = z
  .object({
    id: z.coerce.number().int().positive().optional(),
    name: z.string().trim().min(1, "Permission name is required").max(100, "Permission name cannot exceed 100 characters"),
    description: z.string().trim().max(1000, "Permission description cannot exceed 1000 characters").nullable().optional(),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

const createSchema = z
  .object({
    name: z.string().trim().min(1, "Module name is required").max(255, "Module name cannot exceed 255 characters"),

    description: z.string().trim().max(1000, "Module description cannot exceed 1000 characters").nullable().optional(),

    isActive: z.boolean().optional(),

    permissions: z.array(permissionSchema).optional(),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

const updateSchema = createSchema.partial().strict();

export { permissionSchema, createSchema, updateSchema };
