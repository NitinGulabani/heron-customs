"use client";

import { IconButton } from "@/ui";

import { useDocumentAction } from "./hook";
import { DownloadIconProps } from "./type";

const DownloadIcon = ({
  type,
  id,
  icon = "download",
  title = "Download",
  disabled,
  onClick,
  ...props
}: DownloadIconProps) => {
  const { download, isLoading } = useDocumentAction(type, id);

  return (
    <IconButton
      {...props}
      icon={icon}
      title={title}
      disabled={disabled || isLoading}
      loading={isLoading}
      onClick={() => {
        onClick?.();
        download();
      }}
    />
  );
};

export default DownloadIcon;
