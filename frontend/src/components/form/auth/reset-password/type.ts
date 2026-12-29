import { resetPasswordSchema } from "@/schema/auth";
import { z } from "zod";

type ResetPasswordFormType = z.infer<typeof resetPasswordSchema>;

export type { ResetPasswordFormType };
