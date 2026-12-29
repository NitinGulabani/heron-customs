import axios, { type AxiosError } from "axios";

import {
  clearAuth,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setTokens,
} from "@/storage/auth";

import { buildApiUrl } from "@/system/api/helper/build";
import { modules } from "@/system/api/modules";
import { urls } from "@/system/api/urls";

import { AuthenticatedRequestConfig, RefreshTokenResponse } from "./type";

const REFRESH_STATUS = 419;

let refreshPromise: Promise<string | null> | null = null;

/*
|--------------------------------------------------------------------------
| Axios
|--------------------------------------------------------------------------
*/

/*
 * No default custom headers here: a default header would also be sent to
 * external hosts (presigned S3 uploads) and turn the request into a CORS
 * preflight the bucket does not allow, which the browser reports as a bare
 * "Network Error". Internal headers are added in the request interceptor.
 */
export const axiosInstance = axios.create();

/*
|--------------------------------------------------------------------------
| Request
|--------------------------------------------------------------------------
*/

axiosInstance.interceptors.request.use(
  async (config: AuthenticatedRequestConfig) => {
    /*
     * External request (presigned upload URL): only CORS-safe headers may
     * leave the browser. Drop every custom `x-*` header and Authorization,
     * keep Content-Type / Accept.
     */
    if (config.external) {
      Object.keys(config.headers.toJSON()).forEach((header) => {
        const name = header.toLowerCase();

        if (name === "authorization" || name.startsWith("x-")) {
          config.headers.delete(header);
        }
      });

      return config;
    }

    config.headers.set("x-client-type", "web");

    if (config.authenticate !== true) {
      return config;
    }

    const accessToken = await getAccessToken();

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
);

/*
|--------------------------------------------------------------------------
| Refresh
|--------------------------------------------------------------------------
*/

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = await getRefreshToken();

  if (!refreshToken) {
    return null;
  }

  try {
    const resolved = await buildApiUrl({
      code: "auth.refreshToken",
      params: null,
      urlConfig: urls,
      modules,
    });

    if (!("url" in resolved) || !resolved.url) {
      return null;
    }

    /*
     * Use the base axios instance here.
     * Do not use axiosInstance or the request interceptor will
     * try to attach the expired access token to the refresh request.
     */
    const response = await axios.request<RefreshTokenResponse>({
      url: resolved.url,
      method: resolved.method,
      data: {
        refreshToken,
      },
    });

    const accessToken = response.data?.tokens?.accessToken;
    const refreshTokenNext = response.data?.tokens?.refreshToken;

    if (!accessToken) {
      return null;
    }

    if (refreshTokenNext) {
      await setTokens({
        accessToken,
        refreshToken: refreshTokenNext,
      });
    } else {
      await setAccessToken(accessToken);
    }

    return accessToken;
  } catch {
    return null;
  }
};

/*
|--------------------------------------------------------------------------
| Response
|--------------------------------------------------------------------------
*/

axiosInstance.interceptors.response.use(
  async (response) => {
    /*
     * Token upgrade.
     *
     * Switch APIs can return new access and refresh tokens.
     * Store them immediately so every subsequent request uses
     * the new authentication context.
     */
    const tokens = response.data?.tokens;

    if (tokens?.accessToken && tokens?.refreshToken) {
      await setTokens(tokens);
    }

    return response;
  },

  async (error: AxiosError) => {
    const originalRequest = error.config as
      AuthenticatedRequestConfig | undefined;

    if (
      error.response?.status !== REFRESH_STATUS ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.authenticate !== true
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    /*
     * Prevent multiple simultaneous refresh requests.
     */
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }

    const accessToken = await refreshPromise;

    if (!accessToken) {
      await clearAuth();

      return Promise.reject(error);
    }

    originalRequest.headers.Authorization = `Bearer ${accessToken}`;

    return axiosInstance(originalRequest);
  },
);

export default axiosInstance;

export type { AuthenticatedRequestConfig, RefreshTokenResponse } from "./type";
