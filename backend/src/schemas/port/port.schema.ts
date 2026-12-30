import { z } from "zod";
import { paginationSchema, timezoneSchema } from "@/schemas/shared";

const createSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(150),
    timezone: timezoneSchema,
    cutOffTime: z
      .string()
      .trim()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a 24-hour time such as 16:00"),
    isActive: z.boolean().default(true),
  })
  .strict();

const updateSchema = createSchema.extend({ isActive: z.boolean() }).strict();

const listSchema = paginationSchema;

export { createSchema, updateSchema, listSchema };
