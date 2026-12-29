import { z } from "zod";
import { addressSchema, phoneSchema, toEnum, uploadSchema } from "../shared";
import { CURRENCY, DATE_FORMAT } from "@/constants";
import { pattern } from "@/lib/pattern";

const { branch, account, auth } = pattern;

const optional = (schema: z.ZodType<string>) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    schema.optional().nullable(),
  );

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
      .min(1, "Branch name is required")
      .max(255, "Branch name cannot exceed 255 characters")
      .regex(branch.name, "Invalid branch name"),

    email: z
      .email("Invalid email address")
      .max(255, "Email cannot exceed 255 characters")
      .optional()
      .nullable()
      .or(z.literal("")),
    phone: z
      .object({
        code: z.string().trim().optional().nullable(),

        number: z
          .string()
          .trim()
          .transform((value) => value || undefined)
          .pipe(
            z
              .string()
              .regex(auth.phone, "Phone number must contain 10 to 15 digits")
              .optional(),
          )
          .optional()
          .nullable(),
      })
      .optional()
      .nullable(),
    companyId: z
      .number()
      .int("Company must be valid")
      .positive("Company is required"),

    address: addressSchema.optional().nullable(),

    account: z
      .object({
        bankName: optional(
          z
            .string()
            .max(255, "Bank name cannot exceed 255 characters")
            .regex(account.bank, "Invalid bank name")
            .trim(),
        ),

        ifscCode: optional(
          z
            .string()
            .trim()
            .toUpperCase()
            .regex(account.ifscCode, "Invalid IFSC code"),
        ),

        accountNumber: optional(
          z
            .string()
            .trim()
            .regex(account.accountNumber, "Invalid account number"),
        ),

        upiId: optional(
          z.string().trim().regex(account.upiId, "Invalid UPI ID"),
        ),

        upiNumber: optional(
          z.string().trim().regex(account.upiNumber, "Invalid UPI number"),
        ),

        qrUpload: uploadSchema.optional().nullable(),
      })
      .optional()
      .nullable(),

    dateFormat: toEnum(DATE_FORMAT).default("DD-MM-YYYY"),

    currency: toEnum(CURRENCY).default("INR"),

    signatureUpload: uploadSchema.optional().nullable(),

    isCurrent: z.boolean().optional().default(false),

    isMain: z.boolean().optional().default(false),

    isActive: z.boolean().optional().default(false),
  })
  .strip();
/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

const updateSchema = createSchema.partial().strip();

export { createSchema, updateSchema };
