import { loginSchema } from "@/schema/auth";
import { z } from "zod";

type LoginFormType = z.infer<typeof loginSchema>;

export type { LoginFormType };
