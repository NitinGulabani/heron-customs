import { CSSProperties } from "react";
import { RADIUS_MAP } from "./constant";

type ImageRef = {
  openPreview: () => void;
  closePreview: () => void;
};

type ImageRadius = keyof typeof RADIUS_MAP;

type PreviewProps = {
  style?: Record<string, string>;
  horizontalAlignment?: "center" | "left" | "right";
  verticleAlignment?: "center" | "top" | "bottom";
  fullscreen?: boolean;
  height?: string;
  width?: string;
};
type ImageProps = {
  src: string;
  alt?: string;
  className?: string;
  preview?: boolean;
  previewOverlay?: boolean;
  error?: string;
  style?: CSSProperties;
  onClick?: () => void;
  title?: string;
  previewProps?: PreviewProps;
  radius?: ImageRadius;
  fullWidth?: boolean;
};

export type { ImageProps, PreviewProps, ImageRef };
