import { z } from "zod";
import { paginationSchema } from "@/schemas/shared";

// Sent as form fields next to the invoice file
const createSchema = z
  .object({
    importerId: z.coerce.number().int().min(1, "Choose an importer"),
    portId: z.coerce.number().int().min(1, "Choose a port"),
    arrivalDate: z.iso
      .date("Choose the arrival date")
      .refine((value) => value >= "2000-01-01" && value < "2100-01-01", "Check the year")
      .transform((value) => new Date(`${value}T00:00:00.000Z`)),
  })
  .strict();

const listSchema = paginationSchema;

export { createSchema, listSchema };
