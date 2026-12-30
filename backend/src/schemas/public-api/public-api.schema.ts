import { z } from "zod";
import { DeclarationStatus } from "@/generated/prisma/enums";
import apiKeyMessages from "@/messages/api-key";
import {
  clearSchema as clearanceSchema,
  createSchema as uploadSchema,
  holdSchema as customsHoldSchema,
} from "@/schemas/declaration";

const MAX_ID = 4294967295; // the largest id that the database can store

const toCursor = (id: number) => Buffer.from(`id:${id}`).toString("base64url");

const cursorSchema = z.string().transform((value, context) => {
  const id = Number(/^id:(\d{1,10})$/.exec(Buffer.from(value, "base64url").toString())?.[1]);
  if (id <= MAX_ID) return id;

  context.addIssue({ code: "custom", message: apiKeyMessages.cursor });
  return z.NEVER;
});

const pageSchema = z
  .object({
    cursor: cursorSchema.optional(),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  })
  .strict();

const declarationsSchema = pageSchema.extend({
  status: z.enum(DeclarationStatus).optional(),
  changedSince: z.iso
    .datetime({ offset: true, error: apiKeyMessages.changedSince })
    .transform((value) => new Date(value))
    .optional(),
});

const createSchema = uploadSchema.extend({
  externalReference: z
    .string()
    .trim()
    .max(100)
    .transform((value) => value || undefined)
    .optional(),
});

// Partners do not open a declaration first, so they have no version to send
const holdSchema = customsHoldSchema.omit({ version: true }).strict();
const clearSchema = clearanceSchema.omit({ version: true }).strict();

export { pageSchema, declarationsSchema, createSchema, holdSchema, clearSchema, toCursor };
