import { z } from "zod";

import { phoneSchema, addressSchema, emailSchema } from "../shared";

type CustomerAddressPayload = {
  billingAddress?: {
    addressLine1?: string | null;
  } | null;
  shippingAddress?: {
    addressLine1?: string | null;
  } | null;
};

const requireBillingWhenShipping = (
  data: CustomerAddressPayload,
  ctx: z.RefinementCtx,
) => {
  const shippingLine1 = data.shippingAddress?.addressLine1?.trim() ?? "";
  const billingLine1 = data.billingAddress?.addressLine1?.trim() ?? "";

  if (shippingLine1 && !billingLine1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Address line 1 is required",
      path: ["billingAddress", "addressLine1"],
    });
  }
};

/*
|--------------------------------------------------------------------------
| Fields
|--------------------------------------------------------------------------
*/

const customerFields = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Customer name is required")
      .max(255, "Customer name cannot exceed 255 characters"),

    companyName: z
      .string()
      .trim()
      .max(255, "Company name cannot exceed 255 characters")
      .nullable()
      .optional(),

    email: emailSchema,

    phone: phoneSchema,

    businessLabel: z
      .string()
      .trim()
      .max(100, "Tax type cannot exceed 100 characters")
      .nullable()
      .optional(),

    businessNumber: z
      .string()
      .trim()
      .max(100, "Tax number cannot exceed 100 characters")
      .nullable()
      .optional(),

    notes: z
      .string()
      .trim()
      .max(1000, "Notes cannot exceed 1000 characters")
      .nullable()
      .optional(),

    billingAddress: addressSchema.nullable().optional(),
    shippingAddress: addressSchema.nullable().optional(),
    isActive: z.boolean().default(false),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

const createSchema = customerFields.superRefine(requireBillingWhenShipping);

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

const updateSchema = customerFields
  .partial()
  .strict()
  .superRefine(requireBillingWhenShipping);

export { createSchema, updateSchema };
