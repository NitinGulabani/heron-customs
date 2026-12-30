import { z } from "zod";

const requiredText = (message: string) => z.string({ error: message }).trim().min(1, message);

const importerSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(255),
  country: requiredText("Country is required"),
  taxNumber: requiredText("Tax number is required").max(100),
});

// Blank keeps the saved tax number
const importerUpdateSchema = importerSchema.extend({
  taxNumber: z.string().trim().max(100),
});

const portSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(150),
  timezone: requiredText("Timezone is required"),
  cutOffTime: z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a 24-hour time such as 16:00"),
  isActive: z.boolean(),
});

const exchangeRateSchema = z.object({
  currency: requiredText("Currency is required"),
  month: z.date({ error: "Month is required" }),
  rate: z
    .string()
    .trim()
    .regex(/^\d{1,10}(\.\d{1,8})?$/, "Use a number with up to 8 decimal places")
    .refine((value) => /[1-9]/.test(value), "The rate must be more than 0"),
});

const settingSchema = z.object({
  timezone: requiredText("Timezone is required"),
  baseCurrency: requiredText("Base currency is required"),
  lodgementLeadDays: z
    .string()
    .trim()
    .regex(/^([0-9]|[12]\d|30)$/, "Use a whole number from 0 to 30"),
});

export {
  importerSchema,
  importerUpdateSchema,
  portSchema,
  exchangeRateSchema,
  settingSchema,
};
