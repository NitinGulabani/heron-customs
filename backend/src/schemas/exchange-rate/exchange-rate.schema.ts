import { z } from "zod";
import { currencySchema, paginationSchema } from "@/schemas/shared";

// Kept as text so that no digits are lost
const rate = z
  .string()
  .trim()
  .regex(/^\d{1,10}(\.\d{1,8})?$/, "Use a number with up to 8 decimal places")
  .refine((value) => /[1-9]/.test(value), "The rate must be more than 0");

const createSchema = z
  .object({
    currency: currencySchema,
    month: z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/, "Choose a month"),
    rate,
  })
  .strict();

const updateSchema = z.object({ rate }).strict();

const listSchema = paginationSchema;

export { createSchema, updateSchema, listSchema };
