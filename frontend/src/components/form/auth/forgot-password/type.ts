import { forgotPasswordSchema } from "@/schema/auth";
import { z } from "zod";

type ForgotPasswordFormType = z.infer<typeof forgotPasswordSchema>;

export type { ForgotPasswordFormType };
