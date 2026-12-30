import { z } from "zod";
import { ApiAccess } from "@/generated/prisma/enums";

const createSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(150),
    access: z.enum(ApiAccess, "Choose read-only or read-write"),
  })
  .strict();

export { createSchema };
