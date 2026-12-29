"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { resetPasswordSchema } from "@/schema/auth";

import { Header } from "@/layouts/auth";
import { Button, Link, Message } from "@/ui";
import { Input } from "@/ui/input";

import { useApiMutation, useMessage, useRedirect } from "@/hooks";

import {
  clearForgotPasswordSession,
  getForgotPasswordSession,
} from "@/storage/auth";

import { ResetPasswordFormType } from "./type";

const ResetPasswordForm = () => {
  const { control, handleSubmit, setError } = useForm<ResetPasswordFormType>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const { status, showMessage: show, text } = useMessage();
  const { redirect } = useRedirect();

  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [ready, setReady] = useState(false);
  const redirectRef = useRef(redirect);

  redirectRef.current = redirect;

  useEffect(() => {
    const session = getForgotPasswordSession();

    if (!session?.email || !session.resetToken) {
      redirectRef.current("auth.forgotPassword");
      return;
    }

    setEmail(session.email);
    setResetToken(session.resetToken);
    setReady(true);
  }, []);

  const handleResetPasswordSuccess = useCallback(() => {
    clearForgotPasswordSession();
    redirect("auth.login");
  }, [redirect]);

  const { mutate: resetPassword, isPending } = useApiMutation({
    success: handleResetPasswordSuccess,
    validateHandler: setError,
    message: show,
  });

  const onSubmit = (data: ResetPasswordFormType) => {
    resetPassword({
      endpoint: "adminAuth.resetPassword",
      data: {
        email,
        resetToken,
        password: data.password,
        confirmPassword: data.confirmPassword,
      },
    });
  };

  if (!ready) {
    return null;
  }

  return (
    <div className="flex w-11/12 max-w-lg flex-col gap-4">
      <Header
        title="Reset Password"
        description="Create a new password for your account."
      />

      <Message status={status} text={text} />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="relative flex w-full flex-col gap-6"
      >
        <Input
          name="password"
          type="password"
          label="New Password"
          placeholder="Enter new password"
          control={control}
          toggleable
          required
        />

        <Input
          name="confirmPassword"
          type="password"
          label="Confirm Password"
          placeholder="Confirm new password"
          control={control}
          toggleable
          required
        />

        <Button
          type="submit"
          loading={isPending}
          label="Reset Password"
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

export default ResetPasswordForm;
