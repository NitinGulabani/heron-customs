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

export { uploadSchema };
