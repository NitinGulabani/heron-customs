import { z } from "zod";

import { emailSchema, passwordSchema } from "@/schemas/shared";

const loginSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
  })
  .strict();

const refreshTokenSchema = z
  .object({
    refreshToken: z.string().trim().min(1, "Refresh token is required"),
  })
  .strict();

export { loginSchema, refreshTokenSchema };
