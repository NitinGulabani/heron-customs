import { z } from "zod";

import {
  emailSchema,
  paginationSchema,
  passwordSchema,
  querySchema,
  searchSchema,
  timezoneSchema,
} from "@/schemas/shared";
import { Role } from "@/generated/prisma/client";

const createSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name is required")
      .max(150, "Name cannot exceed 150 characters"),
    email: emailSchema,
    password: passwordSchema,
    role: z.enum(Role),
    timezone: timezoneSchema,
    isActive: z.boolean().optional(),
  })
  .strict();

const userQuerySchema = querySchema
  .extend({
    role: z.enum(Role).optional(),
  })
  .strict();

const listSchema = paginationSchema
  .extend({
    role: z.enum(Role).optional(),
    isActive: z.coerce.boolean().optional(),
  })
  .strict();

const searchFilterSchema = searchSchema
  .extend({
    role: z.enum(Role).optional(),
    isActive: z.coerce.boolean().optional(),
  })
  .strict();

const updateSchema = createSchema
  .omit({ password: true })
  .extend({
    password: passwordSchema.optional(),
  })
  .partial()
  .strict();

const updateStatusSchema = z
  .object({
    isActive: z.boolean(),
  })
  .strict();

export {
  createSchema,
  userQuerySchema,
  listSchema,
  searchFilterSchema,
  updateSchema,
  updateStatusSchema,
};
