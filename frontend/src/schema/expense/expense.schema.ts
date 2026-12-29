import { z } from "zod";

import { PaymentMethod } from "@/enums/payment";
import { uploadSchema } from "../shared";

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

const createSchema = z
  .object({
    amount: z.coerce.number().positive("Amount cannot be negative"),

    note: z
      .string()
      .trim()
      .max(1000, "Note cannot exceed 1000 characters")
      .nullable()
      .optional(),

    paymentMethod: z.enum(PaymentMethod),

    date: z.coerce.date(),

    attachmentUpload: uploadSchema.nullable().optional(),
  })
  .strip();

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

const updateSchema = createSchema.partial().strip();

export { createSchema, updateSchema };
