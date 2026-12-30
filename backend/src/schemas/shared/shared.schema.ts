import { z } from "zod";
import { digit } from "@/lib/pattern";

const idSchema = z.object({
  id: z.coerce.number().int().min(1, "Id is required"),
});

const tokenHashSchema = z.object({
  tokenHash: z.string().regex(/^[a-f0-9]{64}$/, "Invalid session"),
});

const idField = z.number().min(1, "Id is required");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100, "Password cannot exceed 100 characters");

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(
    z.email({
      error: "Please enter a valid email address",
    }),
  );

const statusSchema = z.boolean();

const paginationSchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  })
  .strict();

const searchSchema = z.object({
  search: z.string().trim().optional(),
});

const querySchema = z
  .object({
    isActive: z.coerce.boolean().optional(),
  })
  .strict();

export {
  idSchema,
  tokenHashSchema,
  idField,
  passwordSchema,
  emailSchema,
  statusSchema,
  paginationSchema,
  searchSchema,
  querySchema,
  digit,
};
