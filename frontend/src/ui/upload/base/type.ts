import { ThemeProviderProps } from "@/ui/theme";

import type { ChangeEvent, ComponentType, DragEvent } from "react";
import type { Control, FieldError, FieldValues, Path, UseFieldArrayReturn } from "react-hook-form";
import { UploadMapConfig, UploadValue } from "../type";
import { Area } from "react-easy-crop";

type UploadTarget = keyof NonNullable<ThemeProviderProps["upload"]>["targets"];

type UploadMap = UploadMapConfig[keyof UploadMapConfig];

type UploadTemplate = ComponentType;

type UploadProps<TValue = any> = {
  control: any;
  name: string;
  value?: TValue;
  set?: (value: TValue) => void;
  target: UploadTarget;
  template?: UploadTemplate;
  onUpload?: (data: UploadCallbackData) => void;
  onError?: (error: unknown) => void;
  onRemove?: (data: UploadRemoveCallbackData) => void;
  thumbnail?: string;
};

type UploadedFile = {
  folder: string;
  size: number;
  createdAt: string;
  filename: string;
  format: string;
  type: string;
  url: string;
};

type UploadContext<TSignature = unknown, TUpload = unknown> = {
  target: UploadTarget;
  files: File[];
  signature?: TSignature;
  upload?: TUpload;
};

type UploadPreview = {
  url: string;
  filename?: string;
};

type UploadItem = {
  file: File;
  preview: UploadPreview;
  progress: number;
  status: "pending" | "uploading" | "uploaded" | "error";
  error?: string;
  id?: number;
  clientId: string;
};

type UploadProviderProps<TFieldValues extends FieldValues = FieldValues> = {
  children: React.ReactNode;
  target: UploadTarget;
  name: Path<TFieldValues>;
  control: Control<TFieldValues>;
  defaultImage?: string;
  onUpload?: (value: UploadCallbackData) => void;
  onRemove?: (value: UploadRemoveCallbackData) => void;
  thumbnail?: string;
};

type UploadContextValue = {
  target: UploadTarget;
  config: UploadMap;
  files: File[];
  items: UploadItem[];
  uploadValues: UploadItem[];
  previews: UploadPreview[];
  fieldArray?: UseFieldArrayReturn;

  error?: FieldError;

  isDragging: boolean;
  isGenerating: boolean;
  isUploading: boolean;
  isCheckingStatus: boolean;

  progress: number;
  thumbnailValue?: UploadItem;
  handleThumbnail: (index: number) => void;

  onChoose: (index?: number) => void;
  onEdit: (file: File) => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;

  onDragEnter: (event: DragEvent<HTMLDivElement>) => void;
  onDragOver: (event: DragEvent<HTMLDivElement>) => void;
  onDragLeave: (event: DragEvent<HTMLDivElement>) => void;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;

  onUpload: () => void;
  onRemove: (index?: number) => void;

  fileInputRef: React.RefObject<HTMLInputElement | null>;
  name: string;
  control: any;
};

type UploadRef = {
  upload: () => Promise<boolean | void>;
};

type UploadRemoveCallbackData = {
  id: number;
};

type UploadCallbackData = {
  file: File;
  data: UploadValue;
  target: UploadTarget;
  form: {
    name: string;
    value: UploadValue | UploadValue[];
  };
};

type CropArea = Area;

type CompressImageOptions = {
  maxSizeMB?: number;
  maxWidthOrHeight?: number;
  quality?: number;
};

export type {
  UploadPreview,
  UploadItem,
  UploadProviderProps,
  UploadContextValue,
  UploadProps,
  UploadTemplate,
  UploadTarget,
  UploadedFile,
  UploadRemoveCallbackData,
  UploadCallbackData,
  UploadContext,
  UploadRef,
  CropArea,
  CompressImageOptions,
};
