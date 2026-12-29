import { z } from "zod";

import { emailSchema, passwordSchema, phoneSchema } from "@/schema/shared";
import { pattern } from "@/lib/pattern";

const {
  auth: { otp },
} = pattern;

/*
|--------------------------------------------------------------------------
| Register
|--------------------------------------------------------------------------
*/

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name is required")
      .max(150, "Name cannot exceed 150 characters"),

    email: emailSchema.optional().nullable(),

    phone: phoneSchema,

    isAgree: z.boolean().refine((value) => value, {
      message: "You must agree to the terms and conditions",
    }),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| OTP
|--------------------------------------------------------------------------
*/

const otpSchema = z
  .object({
    otp: z
      .string()
      .trim()
      .min(1, "OTP is required")
      .length(6, "OTP must be 6 digits")
      .regex(otp, "OTP must contain only numbers"),
  })
  .strict();

/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/

const requiredEmailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .toLowerCase()
  .pipe(
    z.email({
      error: "Please enter a valid email address",
    }),
  );

const loginSchema = z
  .object({
    email: requiredEmailSchema,
    password: passwordSchema,
  })
  .strict();

const forgotPasswordSchema = z
  .object({
    email: requiredEmailSchema,
  })
  .strict();

const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password and confirm password do not match",
    path: ["confirmPassword"],
  });

export {
  registerSchema,
  otpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
