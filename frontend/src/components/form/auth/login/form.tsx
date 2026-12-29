"use client";

import { useCallback } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { loginSchema } from "@/schema/auth";

import { Button, Link, Message } from "@/ui";
import { Input } from "@/ui/input";

import { useApiMutation, useMessage, useRedirect } from "@/hooks";

import { setTokens } from "@/storage/auth";
import { useUser } from "@/stores/user";

import { ApiResponse } from "@/types/api";
import { LoginFormType } from "./type";

const LoginForm = () => {
  const { control, handleSubmit, setError } = useForm<LoginFormType>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const { status, showMessage: show, text } = useMessage();

  const { redirect } = useRedirect();
  const { setUser } = useUser();

  const handleLoginSuccess = useCallback(
    async ({ data }: ApiResponse) => {
      const { user, accessToken, refreshToken } = data ?? {};

      if (accessToken && refreshToken) {
        await setTokens({
          accessToken,
          refreshToken,
        });
      }

      if (user) {
        setUser(user);
      }

      redirect("user", {
        role: user?.role?.key,
      });
    },
    [redirect, setUser],
  );

  const { mutate: login, isPending } = useApiMutation({
    success: handleLoginSuccess,
    validateHandler: setError,
    message: show,
  });

  const onSubmit = (data: LoginFormType) => {
    login({
      endpoint: "adminAuth.login",
      data,
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="relative flex w-full flex-col gap-6"
    >
      <Message status={status} text={text} />

      <Input
        name="email"
        type="email"
        label="Email"
        placeholder="Enter email"
        control={control}
        required
      />

      <Input
        name="password"
        type="password"
        label="Password"
        placeholder="Enter password"
        control={control}
        toggleable
        required
      />

      <div className="flex justify-end">
        <Link
          href="auth.forgotPassword"
          className="text-sm font-medium text-primary hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        loading={isPending}
        label="Submit"
        className="w-full"
      />
    </form>
  );
};

export default LoginForm;
