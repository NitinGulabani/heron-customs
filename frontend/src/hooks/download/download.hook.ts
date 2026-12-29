"use client";

import { useState } from "react";

import { queryClient } from "@/provider";
import { request } from "@/system/api";

import { DownloadOptions, DownloadType } from "./type";

const endpoints: Record<DownloadType, string> = {
  quotation: "quotation.download",
  invoice: "invoice.download",
};

const fetchDownload = async (type: DownloadType, id: number | string) => {
  const endpoint = endpoints[type];
  const params = { id: String(id) };

  const response = await queryClient.fetchQuery({
    queryKey: [endpoint, params, null],
    queryFn: () =>
      request({
        endpoint,
        params,
        fullResponse: true,
      }),
  });

  return (response as { data?: { data?: unknown } } | undefined)?.data?.data ?? null;
};

const useDownload = (type: DownloadType, { id }: DownloadOptions = {}) => {
  const [pendingId, setPendingId] = useState<number | string | null>(null);

  const load = async (nextId?: number | string) => {
    const resolved = nextId ?? id;

    if (resolved == null || resolved === "") {
      return null;
    }

    setPendingId(resolved);

    try {
      return await fetchDownload(type, resolved);
    } catch {
      return null;
    } finally {
      setPendingId(null);
    }
  };

  const isPending = (targetId?: number | string) => {
    if (pendingId == null) {
      return false;
    }

    if (targetId == null) {
      return true;
    }

    return String(pendingId) === String(targetId);
  };

  return {
    load,
    isPending,
    isLoading: isPending(id),
    pendingId,
  };
};

export { useDownload };
