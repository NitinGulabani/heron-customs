import { isAxiosError } from "axios";
import axiosInstance from "../instance";
import { buildApiUrl } from "./build";
import { ApiError, ApiRequest } from "@/types/api";
import { urls } from "../urls";
import { modules } from "../modules";
import { AuthenticatedRequestConfig } from "../instance/type";

const request = async <T = any>({
  endpoint,
  url: directUrl,
  data = null,
  params = null,
  query = null,
  method: httpMethod = "post",
  config = {},
  credentials = true,
  fullResponse,
  withStatus = false,
  deviceInfo,
}: ApiRequest) => {
  try {
    const resolved = directUrl
      ? {
          url: directUrl,
          method: httpMethod ?? "GET",
          isExternal: true,
          authenticate: false,
        }
      : await buildApiUrl({
          code: endpoint!,
          params,
          urlConfig: urls,
          modules,
        });

    if (!("url" in resolved) || !resolved.url) {
      throw new Error(
        ("error" in resolved && resolved.error.message) ||
          "Invalid API endpoint",
      );
    }

    const { url, method, isExternal, authenticate } = resolved;

    const response = await axiosInstance.request<T>({
      url,
      method,
      data,
      params: query,
      withCredentials: credentials,
      ...config,
      headers: {
        ...(config.headers ?? {}),
        ...(deviceInfo && {
          "x-device-os": deviceInfo.os,
          "x-device-browser": deviceInfo.browser,
          "x-device-browser-version": deviceInfo.browserVersion,
        }),
      },
      authenticate: Boolean(authenticate) && !isExternal,
      external: Boolean(isExternal),
    } as AuthenticatedRequestConfig);

    return fullResponse ? response : response.data;
  } catch (error) {
    /*
     * Queries opt in to `withStatus` so the HTTP status number survives
     * (403 / 404 / 500 ...) and pages can render the matching error.
     * Mutations keep the original string / field-errors contract.
     */
    if (withStatus) {
      const apiError: ApiError = isAxiosError(error)
        ? {
            message: error.response?.data?.message ?? error.message,
            errors: error.response?.data?.errors,
            status: error.response?.status,
            code: error.response?.data?.code,
            action: error.response?.data?.action,
          }
        : {
            message: error instanceof Error ? error.message : "Unknown Error",
          };

      throw apiError;
    }

    if (isAxiosError(error)) {
      // Prefer structured ApiError so mutations can read code / action too.
      const apiError: ApiError = {
        message: error.response?.data?.message ?? error.message,
        errors: error.response?.data?.errors,
        status: error.response?.status,
        code: error.response?.data?.code,
        action: error.response?.data?.action,
      };

      if (apiError.errors) {
        throw apiError.errors;
      }

      throw apiError;
    }

    if (error instanceof Error) {
      throw error.message;
    }

    throw "Unknown Error";
  }
};

export { request };
