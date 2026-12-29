import { z } from "zod";

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

const createSchema = z
  .object({
    quotationId: z.number().int().positive(),

    comment: z.string().trim().min(1, "Notes are required").max(5000, "Notes cannot exceed 5000 characters"),

    followUpDate: z.coerce.date().nullable().optional(),
  })
  .strict();

export { createSchema };
