import { z } from "zod";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const uploadSchema = z.object({
  file: z
    .instanceof(File, { error: "Choose the commercial invoice" })
    .refine((file) => file.size <= MAX_FILE_SIZE, "The invoice cannot be larger than 10 MB")
    .refine((file) => /\.pdf$/i.test(file.name), "The invoice must be a PDF file"),
  importerId: z.number({ error: "Choose an importer" }),
  portId: z.number({ error: "Choose a port" }),
  arrivalDate: z.date({ error: "Choose the arrival date" }),
});

const optionalDecimal = (places: number) =>
  z
    .string()
    .trim()
    .regex(
      new RegExp(`^(\\d+(\\.\\d{1,${places}})?)?$`),
      `Use a number with up to ${places} decimal places`,
    );

const reviewLineSchema = z
  .object({
    id: z.number().optional(),
    description: z.string().trim().min(1, "Description is required").max(500),
    hsCode: z
      .string()
      .trim()
      .regex(/^[\d. ]*$/, "Use only digits and dots")
      .refine(
        (value) => /^(\d{6,10})?$/.test(value.replace(/\D/g, "")),
        "An HS code has 6 to 10 digits",
      ),
    quantity: optionalDecimal(3),
    netWeightKg: optionalDecimal(3),
    confirmed: z.boolean(),
  })
  .refine(({ confirmed, hsCode }) => !confirmed || hsCode, {
    path: ["hsCode"],
    error: "Enter the HS code before you confirm this line",
  });

// Numbers stay text, so that they reach the server exactly as typed
const reviewSchema = z.object({
  shipment: z.object({
    importerId: z.number({ error: "Choose an importer" }),
    portId: z.number({ error: "Choose a port" }),
    arrivalDate: z.string().min(1, "Choose the arrival date"),
  }),
  exporterName: z.string().trim().max(255),
  invoiceNumber: z.string().trim().max(100),
  invoiceDate: z.string(),
  currency: z.string(),
  totalValue: optionalDecimal(2),
  grossWeightKg: optionalDecimal(3),
  originCountry: z.string(),
  category: z.string(),
  lines: z.array(reviewLineSchema).max(500, "A declaration can have up to 500 goods lines"),
});

type ReviewValues = z.infer<typeof reviewSchema>;

const commentSchema = z.object({ comment: z.string().trim().max(2000) });

const requiredCommentSchema = z.object({
  comment: z.string().trim().min(1, "This cannot be empty").max(2000),
});

const reassignSchema = z.object({
  toUserId: z.number({ error: "Choose who should review it instead" }),
});

const lodgeSchema = z.object({
  lodgementNumber: z.string().trim().min(1, "Enter the lodgement number").max(100),
});

const holdSchema = z.object({
  reason: z.string().trim().min(1, "Enter the reason that customs gave").max(2000),
});

const clearSchema = z.object({
  reference: z.string().trim().min(1, "Enter the clearance reference").max(100),
});

export {
  uploadSchema,
  reviewSchema,
  commentSchema,
  requiredCommentSchema,
  reassignSchema,
  lodgeSchema,
  holdSchema,
  clearSchema,
};
export type { ReviewValues };
