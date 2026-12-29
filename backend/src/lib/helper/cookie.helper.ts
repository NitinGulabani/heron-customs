import { NODE_ENV } from "@/config/env";
import { Request, Response } from "express";
const defaultCookieOptions = {
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  httpOnly: true,
  secure: true,
  sameSite: NODE_ENV == "production" ? ("none" as const) : ("lax" as const),
};

const setCookie = (
  res: Response,
  name: string,
  value: string,
  options: Partial<typeof defaultCookieOptions> = {},
) => {
  res.cookie(name, value, {
    ...defaultCookieOptions,
    ...options,
  });
};

const getCookie = async (req: Request, name: string) => {
  return req.cookies?.[name];
};

const destroyCookie = (
  res: Response,
  name: string,
  options: Partial<typeof defaultCookieOptions> = {},
) => {
  res.clearCookie(name, {
    ...defaultCookieOptions,
    ...options,
  });
};
export { setCookie, getCookie, destroyCookie };
