import { UploadContext } from "./base/type";
import { FILE_TYPES } from "./constant";
import { MEDIA, UploadVariant } from "./enum";

type ImageFileType = (typeof FILE_TYPES.image)[number];
type VideoFileType = (typeof FILE_TYPES.video)[number];
type DocumentFileType = (typeof FILE_TYPES.document)[number];

type FileType = ImageFileType | VideoFileType | DocumentFileType;

type UploadMap = {
  variant: UploadVariant;
  allows: MEDIA | FileType[];
  limit: number;
  maxSize: number;
};

type UploadMapConfig = Record<string, UploadMap>;

type UploadApi<TSignature = unknown, TUpload = unknown> = {
  signature: (context: UploadContext) => void;
  upload: (context: TSignature) => void;
  status: (context: TUpload) => void;
  remove: (context: UploadContext) => void;
};

type UploadConfig<TSignature = unknown, TUpload = unknown> = {
  targets: UploadMapConfig;
  api?: UploadApi<TSignature, TUpload>;
};

type UploadValue = {
  id?: number | null;
  url?: string;
  originalName?: string;
  clientId?: string;
};

type UploadRef = {
  upload: () => Promise<void>;
};
export type { FileType, UploadConfig, UploadMapConfig, UploadValue, UploadRef };
