"use client";

import { CookieOptions } from "./type";
const setCookie = (
  name: string,
  value: string,
  options: CookieOptions = {},
) => {
  const {
    expires,
    maxAge,
    path = "/",
    domain,
    secure = false,
    sameSite = "lax",
  } = options;

  let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;

  cookie += `; Path=${path}`;
  cookie += `; SameSite=${sameSite}`;

  if (expires) {
    cookie += `; Expires=${expires.toUTCString()}`;
  }

  if (maxAge !== undefined) {
    cookie += `; Max-Age=${maxAge}`;
  }

  if (domain) {
    cookie += `; Domain=${domain}`;
  }

  if (secure) {
    cookie += "; Secure";
  }

  document.cookie = cookie;
};

const getCookie = (name: string) => {
  const cookies = document.cookie.split("; ");

  const cookie = cookies.find((item) =>
    item.startsWith(`${encodeURIComponent(name)}=`),
  );

  if (!cookie) {
    return null;
  }

  return decodeURIComponent(
    cookie.substring(encodeURIComponent(name).length + 1),
  );
};

const removeCookie = (name: string, path = "/") => {
  setCookie(name, "", {
    path,
    maxAge: 0,
  });
};

const setAccessToken = (token: string, maxAge = 60 * 60 * 24 * 30) => {
  setCookie("accessToken", token, {
    maxAge,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
};

const getAccessToken = () => {
  return getCookie("accessToken");
};

const removeAccessToken = () => {
  removeCookie("accessToken");
};

export {
  setCookie,
  getCookie,
  removeCookie,
  setAccessToken,
  getAccessToken,
  removeAccessToken,
};
