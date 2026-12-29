import { ChangeEvent, DragEvent, RefObject } from "react";
import { UploadVariant } from "../../enum";
import { UploadItem } from "../type";
import { IconKey } from "@/ui/icon";
import { UseFieldArrayReturn } from "react-hook-form";

type EmptyStateProps = {
  variant: UploadVariant;
  onChoose: () => void;
  isDragging?: boolean;
};

type UploadRef = {
  upload: () => Promise<void>;
};

type UploadPickerProps = {
  variant: UploadVariant;

  files: File[];
  items: UploadItem[];

  fileRef: RefObject<HTMLInputElement | null>;

  multiple?: boolean;
  loading?: boolean;
  isDragging?: boolean;

  progress?: number;

  onChoose: (index?: number) => void;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;

  onDragEnter: (event: DragEvent<HTMLDivElement>) => void;
  onDragOver: (event: DragEvent<HTMLDivElement>) => void;
  onDragLeave: (event: DragEvent<HTMLDivElement>) => void;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;

  onUpload: () => void;
  onRemove: (index?: number) => void;
  name: string;
  control: any;
  fieldArray?: UseFieldArrayReturn;
};

type EmptyStateMap = {
  icon: IconKey;
  label: string;
  description: string;
};
type UploadPreviewProps = {
  variant: UploadVariant;
  item: UploadItem;
  onUpload?: () => void;
  loading?: boolean;
  index?: number;
  remove?: (index: number) => void;
};

type UploadItemStatusProps = {
  item: UploadItem;
};

type UploadPickerHeaderProps = {
  variant: UploadVariant;
  count: number;
  multiple: boolean;
};

type UploadPickerActionsProps = {
  variant: UploadVariant;
  hasFiles: boolean;
  loading: boolean;
  onChoose: () => void;
  onUpload: () => void;
  onRemove: () => void;
};

type SinglePreviewProps = {
  variant: UploadVariant;
  item: UploadItem;
  loading?: boolean;
  onChoose: () => void;
};

export type {
  EmptyStateProps,
  UploadPickerProps,
  EmptyStateMap,
  UploadPreviewProps,
  UploadItemStatusProps,
  UploadPickerHeaderProps,
  UploadPickerActionsProps,
  UploadRef,
  SinglePreviewProps,
};
