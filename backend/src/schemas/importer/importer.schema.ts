import { z } from "zod";
import { countrySchema, paginationSchema } from "@/schemas/shared";

const taxNumber = z.string().trim().max(100, "Tax number cannot exceed 100 characters");

const createSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(255),
    country: countrySchema,
    taxNumber: taxNumber.min(1, "Tax number is required"),
  })
  .strict();

// A blank tax number keeps the saved one, because Declarants cannot see it
const updateSchema = createSchema.extend({ taxNumber: taxNumber.optional() }).strict();

const listSchema = paginationSchema
  .extend({ search: z.string().trim().max(255).optional() })
  .strict();

export { createSchema, updateSchema, listSchema };
