import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiError, ApiRequest, ApiResponse } from "@/types/api";
import { useToast } from "../toast";
import { request, handleServerError } from "@/system/api";
import {
  ApiMutationProps,
  ApiQueryEffectOptions,
  ApiQueryMeta,
  ApiQueryProps,
} from "./type";
import { useEffect } from "react";
import { UseQueryResult } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import { queryClient } from "@/provider";
import { API_STALE_TIME } from "./constant";

const useDeviceInfo = () => {
  const userAgent = navigator.userAgent;

  let os = "Unknown";

  if (/Windows NT 10.0/i.test(userAgent)) os = "Windows 10/11";
  else if (/Windows NT 6.3/i.test(userAgent)) os = "Windows 8.1";
  else if (/Windows NT 6.1/i.test(userAgent)) os = "Windows 7";
  else if (/Mac OS X/i.test(userAgent)) os = "macOS";
  else if (/Linux/i.test(userAgent)) os = "Linux";

  let browser = "Unknown";

  if (/Edg\//i.test(userAgent)) browser = "Edge";
  else if (/Firefox\//i.test(userAgent)) browser = "Firefox";
  else if (/Chrome\//i.test(userAgent)) browser = "Chrome";
  else if (/Safari\//i.test(userAgent)) browser = "Safari";

  const browserVersion =
    userAgent.match(/(?:Edg|Firefox|Chrome|Version)\/([\d.]+)/i)?.[1] ??
    "Unknown";

  return {
    os,
    browser,
    browserVersion,
  };
};

const useApi = ({
  endpoint,
  params = null,
  query = null,
  enabled = true,
  credentials = true,
  config,
  response = true,
  retry = false,
  staleTime = API_STALE_TIME,
  deviceInfo = false,
  refresh,
}: ApiQueryProps) => {
  const browserInfo = useDeviceInfo();
  const result = useQuery<ApiResponse, ApiError>({
    queryKey: [endpoint, params, query],
    queryFn: () =>
      request({
        endpoint,
        params,
        query,
        credentials,
        config,
        fullResponse: response,
        withStatus: true,
        ...(deviceInfo && { deviceInfo: browserInfo }),
      }),
    enabled,
    retry,
    refetchInterval: refresh && ((query) => refresh(query.state.data?.data?.data)),
    // staleTime,
  });

  const api = result.data;

  const defaultMeta: ApiQueryMeta = {
    total: 0,
    page: 1,
    limit: 0,
    totalPages: 0,
  };

  const apiError = result.error as ApiError | null;

  return {
    ...result,
    data: api?.data?.data ?? null,
    meta: api?.data?.meta ?? defaultMeta,
    message: api?.data?.message ?? apiError?.message ?? null,
    response: api,
    // HTTP status number: body status on success, `ApiError.status` on failure.
    // Typed loosely on purpose: it overrides react-query's own `status` field.
    status: (api?.data?.status ?? apiError?.status) as any,
    code: apiError?.code ?? null,
    action: apiError?.action ?? null,
  };
};

const useCache = () => {
  const queryClient = useQueryClient();

  return {
    get: <TData = unknown,>(
      endpoint: string,
      params?: unknown,
      query?: unknown,
    ) => queryClient.getQueryData<TData>([endpoint, params, query]),

    set: <TData = unknown,>(
      endpoint: string,
      data: TData,
      params?: unknown,
      query?: unknown,
    ) => queryClient.setQueryData([endpoint, params, query], data),

    invalidate: (endpoint: string) =>
      queryClient.invalidateQueries({
        queryKey: [endpoint],
      }),
  };
};

function useApiEffect<TData, TError = unknown>(
  query: UseQueryResult<TData, TError>,
  options: ApiQueryEffectOptions<TData, TError>,
) {
  const { data, error, isSuccess, isError } = query;

  useEffect(() => {
    if (isSuccess && data && options.onSuccess) {
      options.onSuccess(data);
    }
  }, [isSuccess, data]);

  useEffect(() => {
    if (isError && error && options.onError) {
      options.onError(error);
    }
  }, [isError, error]);
}

const useApiMutation = ({
  success,
  error,
  settle = () => {},
  validateHandler = null,
  toast,
  message,
  successMessage = true,
  errorMessage = true,
  invalidate = false,
  deviceInfo = false,
}: ApiMutationProps = {}) => {
  const browserInfo = useDeviceInfo();
  const { showMessage } = useToast();

  const mutation = useMutation<ApiResponse, ApiError, ApiRequest>({
    mutationFn: (variables) =>
      request({
        ...variables,
        ...(deviceInfo && { deviceInfo: browserInfo }),
      }),

    onSuccess: (response, variables) => {
      if (successMessage) {
        showMessage(
          toast,
          "success",
          "Success",
          response?.message ?? "Operation Successful",
        );
      }

      if (invalidate === true) {
        queryClient.invalidateQueries();
      } else if (Array.isArray(invalidate)) {
        invalidate.forEach((endpoint) => {
          queryClient.invalidateQueries({
            queryKey: [endpoint],
          });
        });
      }

      if (success) {
        success(response);
      }

      if (!variables?.endpoint) {
        return;
      }

      const module = variables.endpoint.split(".")[0];

      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey[0];

          return typeof key === "string" && key.startsWith(`${module}.`);
        },
      });
    },

    onError: (err) => {
      const handler = message ? message : showMessage;

      if (error) {
        error(err);
        return;
      }

      if (!errorMessage) {
        return;
      }

      handleServerError({
        error: err,
        handler,
        type: message ? "message" : "toast",
        toast: toast ?? null,
        setError: validateHandler,
      });
    },

    onSettled: settle,
  });

  const apiError = mutation.error as ApiError | null;

  return {
    ...mutation,
    code: apiError?.code ?? null,
    action: apiError?.action ?? null,
    status: apiError?.status ?? null,
    message: apiError?.message ?? null,
  };
};

export { useApi, useApiMutation, useApiEffect, useCache, useDeviceInfo };
