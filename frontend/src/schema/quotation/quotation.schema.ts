import { z } from "zod";

import { CostType, DiscountType, Mode, QuotationMode } from "@/enums/payment";
import { addressSchema, uploadSchema } from "../shared";

const discountSchema = z
  .object({
    type: z.enum(DiscountType).nullable().optional(),
    amount: z.coerce
      .number()
      .nonnegative("Discount value cannot be negative")
      .nullable()
      .optional(),
  })
  .optional();
const quotationItemSchema = z
  .object({
    id: z.coerce.number().int().positive().optional(),

    itemId: z.coerce.number().min(1, "Item is required").int().positive(),

    description: z
      .string()
      .trim()
      .max(1000, "Description must be at most 1000 characters")
      .nullable()
      .optional(),

    quantity: z.coerce.number().min(1, "Quantity must be greater than 0"),
    itemCost: z.object({
      type: z.enum(CostType),
      cost: z.coerce.number().nonnegative("Cost cannot be negative"),
    }),
    discount: discountSchema,
    // discountType: z.enum(DiscountType).nullable().optional(),

    // discountValue: z.coerce
    //   .number()
    //   .nonnegative("Discount value cannot be negative")
    //   .nullable()
    //   .optional(),

    taxCode: z
      .string()
      .trim()
      .max(50, "Tax code must be at most 50 characters")
      .nullable()
      .optional(),

    taxValue: z.coerce
      .number()
      .nonnegative("Tax value cannot be negative")
      .nullable()
      .optional(),

    thumbnailUploadId: z.coerce.number().int().positive().nullable().optional(),
  })
  .strip();

const createSchema = z
  .object({
    customerId: z.coerce.number().int().positive("Customer is required"),

    quotationDate: z.coerce.date({
      message: "Quotation date is required",
    }),

    mode: z.enum(Mode),

    discount: discountSchema,

    taxValue: z.coerce
      .number()
      .nonnegative("Tax value cannot be negative")
      .nullable()
      .optional(),

    isRoundOff: z.boolean().optional(),

    attachmentUpload: uploadSchema.nullable().optional(),

    billingAddress: addressSchema.nullable().optional(),

    shippingAddress: addressSchema.nullable().optional(),

    isShippingAddress: z.boolean(),

    termsConditions: z.string().trim().nullable().optional(),

    notes: z.string().trim().nullable().optional(),

    items: z.array(quotationItemSchema).min(1, "At least one item is required"),
  })
  .strip();

const updateSchema = createSchema.partial().strip();

export { quotationItemSchema, createSchema, updateSchema };
