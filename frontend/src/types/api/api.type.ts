import { AxiosRequestConfig, AxiosResponse } from "axios";

export const HTTP_METHODS = ["get", "post", "put", "patch", "delete"] as const;

export type HttpMethod = (typeof HTTP_METHODS)[number];

export type ApiRequest = {
  url?: string;
  endpoint?: string;
  method?: HttpMethod;
  data?: Record<string, any> | null;
  params?: Record<string, any> | null;
  query?: Record<string, any> | null;
  config?: AxiosRequestConfig;
  credentials?: boolean;
  authorization?: boolean;
  fullResponse?: boolean;
  /** Throw `ApiError` (with HTTP `status`) instead of a string / field errors. */
  withStatus?: boolean;
  deviceInfo?: {
    os: string;
    browser: string;
    browserVersion: string;
  };
};

export type ApiResponse = AxiosResponse["data"];

export type ApiError = {
  message: string;
  errors?: string | Record<string, string>;
  status?: number;
  code?: string;
  action?: string;
};
