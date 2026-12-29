import { otpSchema } from "@/schema/auth";
import { z } from "zod";

type OtpVerificationFormType = z.infer<typeof otpSchema>;

export type { OtpVerificationFormType };
