"use client";

import { Button } from "@/ui";

import { useDocumentAction } from "./hook";
import { DownloadButtonProps } from "./type";

const DownloadButton = ({
  type,
  id,
  label = "Download",
  icon = "download",
  disabled,
  loading,
  onClick,
  ...props
}: DownloadButtonProps) => {
  const { download, isLoading } = useDocumentAction(type, id);

  return (
    <Button
      {...props}
      type="button"
      label={label}
      icon={icon}
      disabled={disabled || isLoading}
      loading={loading || isLoading}
      onClick={() => {
        onClick?.();
        download();
      }}
    />
  );
};

export default DownloadButton;
