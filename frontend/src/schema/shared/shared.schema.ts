import { z } from "zod";
import { pattern } from "@/lib/pattern";

const {
  auth: { phone },
} = pattern;
/*
|--------------------------------------------------------------------------
| ID
|--------------------------------------------------------------------------
*/

const idSchema = z.string().trim().min(1, "Id is required");

/*
|--------------------------------------------------------------------------
| Password
|--------------------------------------------------------------------------
*/

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100, "Password cannot exceed 100 characters");

/*
|--------------------------------------------------------------------------
| Email
|--------------------------------------------------------------------------
*/

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(
    z.email({
      error: "Please enter a valid email address",
    }),
  )
  .or(z.literal(""));

/*
|--------------------------------------------------------------------------
| Phone
|--------------------------------------------------------------------------
*/

const phoneSchema = z
  .object({
    code: z.string().trim().min(1, "Country code is required"),

    number: z
      .string()
      .trim()
      .min(1, "Phone number is required")
      .regex(phone, "Phone number must contain 10 to 15 digits"),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| Status
|--------------------------------------------------------------------------
*/

const statusSchema = z
  .string()
  .trim()
  .min(1, "Status is required")
  .max(20, "Status cannot exceed 20 characters");

/*
|--------------------------------------------------------------------------
| Pagination
|--------------------------------------------------------------------------
*/

const paginationSchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(10),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| Upload
|--------------------------------------------------------------------------
*/

const uploadSchema = z
  .object({
    id: z.coerce.number().int().optional().nullable(),
    url: z.string().trim().url().nullable().optional(),
    originalName: z.string().trim().max(255).nullable().optional(),
    clientId: z.string().trim().optional().nullable(),
  })
  .strict();

const addressSchema = z
  .object({
    addressLine1: z
      .string()
      .trim()
      .max(255, "Address line 1 cannot exceed 255 characters")
      .nullable()
      .optional(),

    addressLine2: z
      .string()
      .trim()
      .max(255, "Address line 2 cannot exceed 255 characters")
      .nullable()
      .optional(),

    countryCode: z
      .string()
      .trim()
      .min(1, "Country is required")
      .max(3, "Country code cannot exceed 3 characters")
      .default("IN"),
    state: z.string().trim().nullable().optional(),

    city: z
      .string()
      .trim()
      .max(255, "City cannot exceed 255 characters")
      .nullable()
      .optional(),

    postalCode: z
      .string()
      .trim()
      .max(20, "Pincode cannot exceed 20 characters")
      .nullable()
      .optional(),
  })
  .strict();

export {
  idSchema,
  passwordSchema,
  emailSchema,
  phoneSchema,
  statusSchema,
  paginationSchema,
  uploadSchema,
  addressSchema,
};
