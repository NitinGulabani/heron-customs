import { z } from "zod";

import { emailSchema, passwordSchema } from "@/schemas/shared";

const loginSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
  })
  .strict();

export { loginSchema };
