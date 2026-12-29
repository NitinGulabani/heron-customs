"use client";

import { useCallback } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import { forgotPasswordSchema } from "@/schema/auth";

import { Header } from "@/layouts/auth";
import { Button, Link, Message } from "@/ui";
import { Input } from "@/ui/input";

import { useApiMutation, useMessage, useRedirect } from "@/hooks";

import { ENVIRONMENT } from "@/config/env";
import { setForgotPasswordSession } from "@/storage/auth";
import { ApiResponse } from "@/types/api";

import { ForgotPasswordFormType } from "./type";

const ForgotPasswordForm = () => {
  const { control, handleSubmit, setError } = useForm<ForgotPasswordFormType>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
    },
  });

  const { status, showMessage: show, text } = useMessage();
  const { getRoute } = useRedirect();
  const router = useRouter();

  const handleForgotPasswordSuccess = useCallback(
    ({ data }: ApiResponse) => {
      const email = String(data?.email ?? "");

      setForgotPasswordSession({
        email,
        otp:
          ENVIRONMENT !== "production" && data?.otp ? String(data.otp) : null,
      });

      router.push(
        `${getRoute("auth.otpVerification")}?email=${encodeURIComponent(email)}`,
      );
    },
    [getRoute, router],
  );

  const { mutate: sendOtp, isPending } = useApiMutation({
    success: handleForgotPasswordSuccess,
    validateHandler: setError,
    message: show,
  });

  const onSubmit = (data: ForgotPasswordFormType) => {
    sendOtp({
      endpoint: "adminAuth.forgotPassword",
      data,
    });
  };

  return (
    <div className="flex w-11/12 max-w-lg flex-col gap-4">
      <Header
        title="Forgot Password"
        description="Enter your email and we will send you an OTP."
      />

      <Message status={status} text={text} />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="relative flex w-full flex-col gap-6"
      >
        <Input
          name="email"
          type="email"
          label="Email"
          placeholder="Enter email"
          control={control}
          required
        />

        <Button
          type="submit"
          loading={isPending}
          label="Send OTP"
          className="w-full"
        />
      </form>

      <Link
        href="auth.login"
        className="text-sm font-medium text-primary hover:underline"
      >
        Back to Sign In
      </Link>
    </div>
  );
};

export default ForgotPasswordForm;
