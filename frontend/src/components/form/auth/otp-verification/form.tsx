"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";

import { otpSchema } from "@/schema/auth";

import { Header } from "@/layouts/auth";
import { Button, Link, Message } from "@/ui";
import { OTP } from "@/ui/input";

import { useApiMutation, useMessage, useRedirect } from "@/hooks";

import { ENVIRONMENT } from "@/config/env";
import {
  getForgotPasswordSession,
  setForgotPasswordSession,
} from "@/storage/auth";
import { ApiResponse } from "@/types/api";

import { OtpVerificationFormType } from "./type";

const OtpVerificationForm = () => {
  const { control, handleSubmit, setError } = useForm<OtpVerificationFormType>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: "",
    },
  });

  const { status, showMessage: show, text } = useMessage();
  const { getRoute, redirect } = useRedirect();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const redirectRef = useRef(redirect);

  redirectRef.current = redirect;

  useEffect(() => {
    const queryEmail = searchParams.get("email")?.trim().toLowerCase() ?? "";
    const session = getForgotPasswordSession();
    const nextEmail = queryEmail || session?.email || "";

    if (!nextEmail) {
      redirectRef.current("auth.forgotPassword");
      return;
    }

    setForgotPasswordSession({
      email: nextEmail,
      resetToken: session?.resetToken ?? null,
      otp: session?.otp ?? null,
    });

    setEmail(nextEmail);

    if (ENVIRONMENT !== "production" && session?.otp) {
      setDevOtp(session.otp);
    }

    setReady(true);
  }, [searchParams]);

  const handleVerifyOtpSuccess = useCallback(
    ({ data }: ApiResponse) => {
      const resetToken = String(data?.resetToken ?? "");
      const nextEmail = String(data?.email ?? email);

      setForgotPasswordSession({
        email: nextEmail,
        resetToken,
        otp: null,
      });

      router.push(getRoute("auth.resetPassword"));
    },
    [email, getRoute, router],
  );

  const { mutate: verifyOtp, isPending } = useApiMutation({
    success: handleVerifyOtpSuccess,
    validateHandler: setError,
    message: show,
  });

  const { mutate: resendOtp, isPending: isResending } = useApiMutation({
    success: ({ data }: ApiResponse) => {
      if (ENVIRONMENT !== "production" && data?.otp) {
        const nextOtp = String(data.otp);

        setForgotPasswordSession({
          email,
          otp: nextOtp,
        });
        setDevOtp(nextOtp);
      }

      show({
        status: "success",
        text: "OTP has been resent successfully.",
      });
    },
    message: show,
  });

  const onSubmit = (data: OtpVerificationFormType) => {
    verifyOtp({
      endpoint: "adminAuth.verifyOtp",
      data: {
        email,
        otp: data.otp,
      },
    });
  };

  const handleResendOtp = () => {
    resendOtp({
      endpoint: "adminAuth.resendOtp",
      data: {
        email,
      },
    });
  };

  if (!ready) {
    return null;
  }

  return (
    <div className="flex w-11/12 max-w-lg flex-col gap-4">
      <Header
        title="OTP Verification"
        description="Enter the verification code sent to your email."
      />

      <Message status={status} text={text} />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="relative flex w-full flex-col gap-2"
      >
        {ENVIRONMENT !== "production" && devOtp && (
          <div className="my-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <div className="font-medium">Test Environment</div>
            <div className="mt-1">
              This is a staging/test environment, so the OTP is displayed here
              for testing purposes.
            </div>
            <div className="mt-2 font-semibold tracking-wider">OTP: {devOtp}</div>
          </div>
        )}

        <OTP name="otp" control={control} />

        <Button
          type="submit"
          loading={isPending}
          label="Verify OTP"
          className="mt-5 w-full"
        />

        <div className="flex items-center justify-center gap-2 text-sm">
          <span className="text-muted-foreground">Didn't receive the code?</span>

          <Button
            type="button"
            variant="text"
            label="Resend OTP"
            className="text-sm font-semibold text-secondary hover:text-muted-foreground dark:text-primary"
            loading={isResending}
            disabled={isResending}
            onClick={handleResendOtp}
          />
        </div>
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

export default OtpVerificationForm;
