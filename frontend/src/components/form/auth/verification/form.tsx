"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { otpSchema } from "@/schema/auth";

import { Button, Message } from "@/ui";
import { OTP } from "@/ui/input";

import { useApiMutation, useMessage, useRedirect } from "@/hooks";

import { AuthType } from "@/enums/auth";

import { clearVerification, getVerification, setTokens } from "@/storage/auth";

import { useUser } from "@/stores/user";

import { ApiResponse } from "@/types/api";
import { ENVIRONMENT } from "@/config/env";
import { VerificationFormType, VerificationState } from "./type";

const VerificationForm = () => {
  const { control, handleSubmit, setError } = useForm<VerificationFormType>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: "",
    },
  });

  const { status, showMessage: show, text } = useMessage();
  const { redirect } = useRedirect();
  const { setUser } = useUser();

  const [verification, setVerification] = useState<VerificationState | null>(
    null,
  );

  const [verificationOtp, setVerificationOtp] = useState<string | null>(null);

  const leaveVerification = useRef(false);
  const redirectRef = useRef(redirect);
  const showRef = useRef(show);

  redirectRef.current = redirect;
  showRef.current = show;

  useEffect(() => {
    let active = true;

    const loadVerification = async () => {
      const state = await getVerification();

      if (!active || leaveVerification.current) {
        return;
      }

      if (!state) {
        showRef.current({
          status: "error",
          text: "Verification session not found",
        });

        redirectRef.current("auth.login");
        return;
      }

      setVerification(state);

      if (ENVIRONMENT !== "production") {
        setVerificationOtp(localStorage.getItem("verification-otp"));
      }
    };

    loadVerification();

    return () => {
      active = false;
    };
  }, []);

  const handleResendOtpSuccess = useCallback(({ data }: ApiResponse) => {
    const { otp } = data ?? {};

    if (ENVIRONMENT !== "production" && otp) {
      const nextOtp = String(otp);

      localStorage.setItem("verification-otp", nextOtp);
      setVerificationOtp(nextOtp);
    }

    show({
      status: "success",
      text: "OTP has been resent successfully.",
    });
  }, []);

  const handleVerificationSuccess = useCallback(
    async ({ data }: ApiResponse) => {
      if (!verification) {
        return;
      }

      leaveVerification.current = true;

      const { user, accessToken, refreshToken } = data ?? {};

      if (verification.type === AuthType.LOGIN && accessToken && refreshToken) {
        await setTokens({
          accessToken,
          refreshToken,
        });
      }

      if (verification.type === AuthType.LOGIN) {
        if (user) {
          setUser(user);
        }

        await clearVerification();
        localStorage.removeItem("verification-otp");

        redirect("user", {
          role: user?.role?.key,
        });

        return;
      }

      redirect(verification.redirectTo || "auth.login");
    },
    [redirect, setUser, verification],
  );

  const { mutate: verify, isPending } = useApiMutation({
    success: handleVerificationSuccess,
    validateHandler: setError,
    message: show,
  });

  const { mutate: resendOtp, isPending: isResending } = useApiMutation({
    message: show,
    success: handleResendOtpSuccess,
  });

  const handleResendOtp = useCallback(() => {
    if (!verification) {
      show({
        status: "error",
        text: "Verification session not found",
      });

      redirect("auth.login");
      return;
    }

    resendOtp({
      endpoint: "auth.resendOtp",
      data: {
        id: verification.id,
        phone: verification.phone,
        type: verification.type,
      },
    });
  }, [redirect, show, verification, resendOtp]);

  const onSubmit = (data: VerificationFormType) => {
    if (!verification) {
      show({
        status: "error",
        text: "Verification session not found",
      });

      redirect("auth.login");
      return;
    }

    const { id, phone, type, endpointKey } = verification;

    const payload = {
      id,
      phone,
      otp: data.otp,
      type,
    };

    verify({
      endpoint: endpointKey,
      data: payload,
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="relative flex w-full flex-col gap-2"
    >
      <Message status={status} text={text} />

      {ENVIRONMENT == "development" && verificationOtp && (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 my-3">
          <div className="font-medium">Test Environment</div>

          <div className="mt-1">
            This is a staging/test environment, so the OTP is displayed here for
            testing purposes.
          </div>

          <div className="mt-2 font-semibold tracking-wider">
            OTP: {verificationOtp}
          </div>
        </div>
      )}

      <OTP name="otp" control={control} />

      <Button
        type="submit"
        loading={isPending}
        label="Submit"
        className="w-full mt-5"
      />

      <div className="flex items-center gap-2 justify-center text-sm">
        <span className="text-muted-foreground">Didn't receive the code?</span>

        <Button
          type="button"
          variant="text"
          label="Resend OTP"
          className="text-sm text-secondary dark:text-primary hover:text-muted-foreground font-semibold"
          loading={isResending}
          disabled={isResending}
          onClick={handleResendOtp}
        />
      </div>
    </form>
  );
};

export default VerificationForm;
