import { otpSchema } from "@/schema/auth";
import { AuthType } from "@/enums/auth";
import { Phone } from "@/types/user";
import { z } from "zod";

type VerificationFormType = z.infer<typeof otpSchema>;

type VerificationState = {
  type: AuthType;
  id: number;
  phone: Phone;
  redirectTo: string;
  endpointKey: string;
};

export type { VerificationFormType, VerificationState };
