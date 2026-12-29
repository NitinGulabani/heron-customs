"use client";

import { useState } from "react";

import { useDownload, DownloadType } from "@/hooks/download";

import { renderDocument } from "./render";

const saveFile = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
};

const useDocumentAction = (type: DownloadType, id?: number | string) => {
  const { load, isLoading, isPending } = useDownload(type, { id });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const closePreview = () => {
    setOpen(false);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const download = async (targetId?: number | string) => {
    const data = await load(targetId ?? id);

    if (!data) {
      return;
    }

    const file = await renderDocument(type, data);
    saveFile(file.blob, file.name);
  };

  const preview = async (targetId?: number | string) => {
    const data = await load(targetId ?? id);

    if (!data) {
      return;
    }

    const file = await renderDocument(type, data);
    const url = URL.createObjectURL(file.blob);

    setPreviewUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }

      return url;
    });
    setOpen(true);
  };

  return {
    download,
    preview,
    closePreview,
    previewUrl,
    open,
    isLoading,
    isPending,
  };
};

export { useDocumentAction };
