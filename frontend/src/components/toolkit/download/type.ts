import { ButtonProps, IconButtonProps } from "@/ui/button/type";

import { DownloadType } from "@/hooks/download";

type DownloadFile = {
  blob: Blob;
  name: string;
};

type DownloadButtonProps = Omit<ButtonProps, "onClick" | "type"> & {
  type: DownloadType;
  id: number | string;
  onClick?: () => void;
};

type DownloadIconProps = Omit<IconButtonProps, "onClick" | "loading" | "type"> & {
  type: DownloadType;
  id: number | string;
  onClick?: () => void;
};

type DownloadPreviewProps = Omit<ButtonProps, "onClick" | "type"> & {
  type: DownloadType;
  id: number | string;
  onClick?: () => void;
};

type DownloadModalProps = {
  open: boolean;
  close: () => void;
  title?: string;
  children: React.ReactNode;
};

export type { DownloadButtonProps, DownloadFile, DownloadIconProps, DownloadModalProps, DownloadPreviewProps };
