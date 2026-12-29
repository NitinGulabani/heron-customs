import { Phone } from "@/types/user";
import { AuthType } from "@/enums/auth";

interface RegisterRequest {
  name: string;
  email?: string | null;
  phone: Phone;
  isAgree: boolean;
}

interface SendOtpRequest {
  phone: Phone;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface ForgotPasswordRequest {
  email: string;
}

interface VerifyResetOtpRequest {
  email: string;
  otp: string;
}

interface ResetPasswordRequest {
  email: string;
  resetToken: string;
  password: string;
  confirmPassword: string;
}

interface VerificationRequest {
  id: number;
  phone: Phone;
  otp: string;
  type: AuthType;
}

interface RefreshTokenRequest {
  refreshToken: string;
}

export type {
  RegisterRequest,
  SendOtpRequest,
  LoginRequest,
  ForgotPasswordRequest,
  VerifyResetOtpRequest,
  ResetPasswordRequest,
  VerificationRequest,
  RefreshTokenRequest,
};
