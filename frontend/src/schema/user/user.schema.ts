import { z } from "zod";

import { passwordSchema } from "@/schema/shared";
import { UserRole } from "@/enums/user";

const requiredEmailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .toLowerCase()
  .pipe(
    z.email({
      error: "Please enter a valid email address",
    }),
  );

const createSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name is required")
      .max(150, "Name cannot exceed 150 characters"),
    email: requiredEmailSchema,
    password: passwordSchema,
    role: z.enum(UserRole),
    timezone: z
      .string()
      .trim()
      .min(1, "Timezone is required")
      .max(64, "Timezone cannot exceed 64 characters"),
    isActive: z.boolean(),
  })
  .strict();

const updateSchema = createSchema
  .omit({ password: true })
  .extend({
    password: z.union([passwordSchema, z.literal("")]).optional(),
  })
  .strict();

export { createSchema, updateSchema };
