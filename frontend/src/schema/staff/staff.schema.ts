import { z } from "zod";
import { phoneSchema } from "../shared";
import { UserStatus } from "@/enums/user";

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

const createSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Staff name is required")
      .max(255, "Staff name cannot exceed 255 characters"),
    email: z
      .union([
        z.literal(""),
        z
          .email({ error: "Invalid email address" })
          .max(255, "Email cannot exceed 255 characters"),
      ])
      .optional()
      .nullable(),
    phone: phoneSchema,

    status: z.enum(UserStatus).nullable(),

    jobRoleId: z.coerce.number().int().positive("Job role is required"),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

const updateSchema = createSchema.partial().strict();

export { createSchema, updateSchema };
