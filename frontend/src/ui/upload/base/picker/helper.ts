import { IconKey } from "@/ui/icon";
import { UploadVariant } from "../../enum";
import { ICON_MAP, LABEL_MAP } from "./constant";

const formatFileSize = (size: number) => {
  if (size === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];

  const index = Math.floor(Math.log(size) / Math.log(1024));

  return `${parseFloat((size / Math.pow(1024, index)).toFixed(2))} ${units[index]}`;
};

const getLabel = (variant: UploadVariant, multiple: boolean) => {
  const labels = LABEL_MAP[variant];

  return multiple ? labels.multiple : labels.single;
};

const getIcon = (variant: UploadVariant): IconKey => {
  return ICON_MAP[variant];
};

export { formatFileSize, getIcon, getLabel };
