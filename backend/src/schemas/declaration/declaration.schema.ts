import { z } from "zod";
import { DeclarationStatus, GoodsCategory } from "@/generated/prisma/enums";
import declarationMessages from "@/messages/declaration";
import { countrySchema, currencySchema, paginationSchema } from "@/schemas/shared";

const daySchema = z.iso
  .date("Choose the arrival date")
  .refine((value) => value >= "2000-01-01" && value < "2100-01-01", "Check the year")
  .transform((value) => new Date(`${value}T00:00:00.000Z`));

const shipmentSchema = z
  .object({
    importerId: z.coerce.number().int().min(1, "Choose an importer"),
    portId: z.coerce.number().int().min(1, "Choose a port"),
    arrivalDate: daySchema,
  })
  .strict();

// Sent as form fields next to the invoice file
const createSchema = shipmentSchema;

const SORT_KEYS = ["createdAt", "arrivalDate", "deadlineAt", "status", "importer", "port"] as const;

const filterId = z.coerce.number().int().min(1).optional();

const filterFields = {
  status: z.enum(DeclarationStatus).optional(),
  brokerId: filterId,
  importerId: filterId,
  portId: filterId,
  arrivalFrom: daySchema.optional(),
  arrivalTo: daySchema.optional(), // this day is included
};

type ArrivalDates = { arrivalFrom?: Date; arrivalTo?: Date };
const isInOrder = ({ arrivalFrom, arrivalTo }: ArrivalDates) =>
  !arrivalFrom || !arrivalTo || arrivalFrom <= arrivalTo;
const orderError = { path: ["arrivalTo"], error: declarationMessages.filters.dates };

const filtersSchema = z.object(filterFields).strict().refine(isInOrder, orderError);

const listSchema = paginationSchema
  .extend({
    ...filterFields,
    sortKey: z.enum(SORT_KEYS).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .refine(isInOrder, orderError);

// An empty box means that the value is missing
const optional = <T extends z.ZodType>(schema: T) => {
  return z.preprocess(
    (value) => (typeof value === "string" && !value.trim() ? null : value),
    schema.nullable(),
  );
};

// Decimals travel as text, so that they stay exact
const decimal = (integerDigits: number, places: number) => {
  return z
    .string()
    .trim()
    .regex(
      new RegExp(`^\\d{1,${integerDigits}}(\\.\\d{1,${places}})?$`),
      `Use a number with up to ${places} decimal places`,
    );
};

const hsCodeSchema = z
  .string()
  .regex(/^[\d. ]+$/, "Use only digits and dots")
  .transform((value) => value.replace(/\D/g, ""))
  .refine((value) => /^\d{6,10}$/.test(value), "An HS code has 6 to 10 digits");

const lineSchema = z
  .object({
    id: z.number().int().min(1).optional(), // left out for a new line
    description: z.string().trim().min(1, "Description is required").max(500),
    hsCode: optional(hsCodeSchema),
    quantity: optional(decimal(11, 3)),
    netWeightKg: optional(decimal(11, 3)),
    confirmed: z.boolean(),
  })
  .strict()
  .refine(({ confirmed, hsCode }) => !confirmed || hsCode, {
    path: ["hsCode"],
    error: declarationMessages.line.codeNeeded,
  });

// The whole form is sent. Lines that are left out are removed.
const updateSchema = z
  .object({
    version: z.number().int().min(1),
    shipment: shipmentSchema.optional(), // left out when it stays as it is
    exporterName: optional(z.string().trim().max(255)),
    invoiceNumber: optional(z.string().trim().max(100)),
    invoiceDate: optional(
      z.iso
        .date("Enter a valid date")
        .refine((value) => value >= "2000-01-01" && value < "2100-01-01", "Check the year"),
    ),
    currency: optional(currencySchema),
    totalValue: optional(decimal(16, 2)),
    grossWeightKg: optional(decimal(11, 3)),
    originCountry: optional(countrySchema),
    category: optional(z.enum(GoodsCategory)),
    lines: z.array(lineSchema).max(500, "A declaration can have up to 500 goods lines"),
  })
  .strict()
  .superRefine(({ lines }, context) => {
    const ids = lines.flatMap(({ id }) => id ?? []);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({ code: "custom", path: ["lines"], message: "A goods line is repeated" });
    }
  });

// The version that the user was looking at
const version = z.number().int().min(1);

const submitSchema = z.object({ version }).strict();

const approveSchema = z
  .object({ version, comment: optional(z.string().trim().max(2000)).default(null) })
  .strict();

const returnSchema = z
  .object({
    version,
    comment: z.string().trim().min(1, declarationMessages.review.commentNeeded).max(2000),
  })
  .strict();

const rejectSchema = z
  .object({
    version,
    reason: z.string().trim().min(1, declarationMessages.review.reasonNeeded).max(2000),
  })
  .strict();

const reassignSchema = z
  .object({
    version,
    fromUserId: z.number().int().min(1),
    toUserId: z.number().int().min(1, "Choose who should review it instead"),
  })
  .strict();

const lodgeSchema = z
  .object({
    version,
    lodgementNumber: z.string().trim().min(1, declarationMessages.customs.numberNeeded).max(100),
  })
  .strict();

const holdSchema = z
  .object({
    version,
    reason: z.string().trim().min(1, declarationMessages.customs.reasonNeeded).max(2000),
  })
  .strict();

const clearSchema = z
  .object({
    version,
    reference: z.string().trim().min(1, declarationMessages.customs.referenceNeeded).max(100),
  })
  .strict();

export {
  createSchema,
  filtersSchema,
  listSchema,
  updateSchema,
  submitSchema,
  approveSchema,
  returnSchema,
  rejectSchema,
  reassignSchema,
  lodgeSchema,
  holdSchema,
  clearSchema,
};
