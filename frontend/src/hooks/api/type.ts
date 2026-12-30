import { ApiError, ApiResponse } from "@/types/api";

import { RefObject } from "react";
import { AxiosRequestConfig } from "axios";
import { UseQueryResult } from "@tanstack/react-query";
import { ApiMessage } from "../message/type";

/*
|--------------------------------------------------------------------------
| Status Code
|--------------------------------------------------------------------------
*/

type StatusCode =
  // 1xx
  | 100
  | 101
  | 102
  | 103

  // 2xx
  | 200
  | 201
  | 202
  | 203
  | 204
  | 205
  | 206
  | 207
  | 208
  | 226

  // 3xx
  | 300
  | 301
  | 302
  | 303
  | 304
  | 305
  | 307
  | 308

  // 4xx
  | 400
  | 401
  | 402
  | 403
  | 404
  | 405
  | 406
  | 407
  | 408
  | 409
  | 410
  | 411
  | 412
  | 413
  | 414
  | 415
  | 416
  | 417
  | 418
  | 421
  | 422
  | 423
  | 424
  | 425
  | 426
  | 428
  | 429
  | 431
  | 451

  // 5xx
  | 500
  | 501
  | 502
  | 503
  | 504
  | 505
  | 506
  | 507
  | 508
  | 510
  | 511;

/*
|--------------------------------------------------------------------------
| Query Props
|--------------------------------------------------------------------------
*/

type ApiQueryProps = {
  endpoint: string;
  params?: Record<string, any> | null;
  query?: Record<string, any> | null;
  enabled?: boolean;
  credentials?: boolean;
  config?: AxiosRequestConfig;
  response?: boolean;
  retry?: boolean;
  staleTime?: number;
  deviceInfo?: boolean;
  /** Milliseconds until the next refresh, or false to stop. Gets the latest `data`. */
  refresh?: (data: unknown) => number | false;
};

/*
|--------------------------------------------------------------------------
| Query Effect
|--------------------------------------------------------------------------
*/

type ApiQueryEffectOptions<TData, TError = unknown> = {
  onSuccess?: (data: TData) => void;
  onError?: (error: TError) => void;
};

/*
|--------------------------------------------------------------------------
| Mutation
|--------------------------------------------------------------------------
*/

type ApiMutationProps = {
  success?: (response: ApiResponse) => void;
  error?: (error: ApiError) => void;
  settle?: (data: any) => void;
  toast?: RefObject<any | null>;
  validateHandler?: any;
  message?: ApiMessage | null;
  successMessage?: boolean;
  errorMessage?: boolean;
  invalidate?: boolean | string[];
  deviceInfo?: boolean;
};

/*
|--------------------------------------------------------------------------
| Query Meta
|--------------------------------------------------------------------------
*/

type ApiQueryMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/*
|--------------------------------------------------------------------------
| Query API Response
|--------------------------------------------------------------------------
*/

type ApiQueryApiResponse<TData = unknown> = {
  data: TData | null;
  meta: ApiQueryMeta | null;
  message: string | null;
  status: StatusCode;
};

/*
|--------------------------------------------------------------------------
| Query Response
|--------------------------------------------------------------------------
*/

type ApiQueryResponse<TData = unknown> = UseQueryResult<
  ApiQueryApiResponse<TData>,
  ApiError
> & {
  data: TData | null;
  meta: ApiQueryMeta;
  message: string | null;
  response: ApiQueryApiResponse<TData> | null;
  status: StatusCode;
  code: string | null;
  action: string | null;
};

export type {
  StatusCode,
  ApiMutationProps,
  ApiQueryProps,
  ApiQueryEffectOptions,
  ApiQueryResponse,
  ApiQueryApiResponse,
  ApiQueryMeta,
};
