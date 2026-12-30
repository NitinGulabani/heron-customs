import { z } from "zod";
import { currencySchema, timezoneSchema } from "@/schemas/shared";

const updateSchema = z
  .object({
    timezone: timezoneSchema,
    baseCurrency: currencySchema,
    lodgementLeadDays: z.number().int().min(0).max(30, "Use 30 days or fewer"),
  })
  .strict();

export { updateSchema };
