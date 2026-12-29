"use client";

import { Button } from "@/ui";

import { useDocumentAction } from "./hook";
import DownloadModal from "./modal";
import { DownloadPreviewProps } from "./type";

const DownloadPreview = ({
  type,
  id,
  label = "Preview",
  icon = "eye",
  disabled,
  loading,
  onClick,
  ...props
}: DownloadPreviewProps) => {
  const { preview, closePreview, previewUrl, open, isLoading } =
    useDocumentAction(type, id);

  return (
    <>
      <Button
        {...props}
        type="button"
        label={label}
        icon={icon}
        disabled={disabled || isLoading}
        loading={loading || isLoading}
        onClick={() => {
          onClick?.();
          preview();
        }}
      />

      <DownloadModal open={open} close={closePreview} title="Preview">
        {previewUrl ? (
          <iframe
            title="Quotation preview"
            src={previewUrl}
            className="h-[75vh] w-full"
          />
        ) : null}
      </DownloadModal>
    </>
  );
};

export default DownloadPreview;
