import { MouseEvent, RefObject } from "react";

import { ImageRef } from "@/ui/image/type";

type ImageTemplateProps = {
  className?: string;
};

type ImageTemplateEmptyProps = {
  isDragging: boolean;
};

type ImageTemplatePreviewProps = {
  imageRef: RefObject<ImageRef | null>;
  url: string;
  filename?: string;
  canEdit: boolean;
  onPreview: (event: MouseEvent) => void;
  onChoose: (event: MouseEvent) => void;
  onEdit: (event: MouseEvent) => void;
  onRemove: (event: MouseEvent) => void;
};

export type { ImageTemplateProps, ImageTemplateEmptyProps, ImageTemplatePreviewProps };
