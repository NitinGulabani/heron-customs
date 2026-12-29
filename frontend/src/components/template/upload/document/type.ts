import { MouseEvent } from "react";

type DocumentTemplateProps = {
  className?: string;
};

type DocumentTemplateEmptyProps = {
  isDragging: boolean;
};

type DocumentKind = "image" | "pdf" | "file";

type DocumentTemplatePreviewProps = {
  url: string;
  filename?: string;
  kind: DocumentKind;
  onOpen: (event: MouseEvent) => void;
  onChoose: (event: MouseEvent) => void;
  onRemove: (event: MouseEvent) => void;
};

export type { DocumentTemplateProps, DocumentTemplateEmptyProps, DocumentTemplatePreviewProps, DocumentKind };
