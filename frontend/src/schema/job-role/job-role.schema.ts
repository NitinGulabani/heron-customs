import { z } from "zod";

/* -------------------------------------------------------------------------- */
/* Create                                                                     */
/* -------------------------------------------------------------------------- */

const createSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Job role name is required")
      .max(255, "Job role name cannot exceed 255 characters"),

    description: z
      .string()
      .trim()
      .max(1000, "Job role description cannot exceed 1000 characters")
      .nullable()
      .optional(),

    isActive: z.boolean().optional(),
  })
  .strict();

/* -------------------------------------------------------------------------- */
/* Update                                                                     */
/* -------------------------------------------------------------------------- */

const updateSchema = createSchema.partial().strict();

export { createSchema, updateSchema };
