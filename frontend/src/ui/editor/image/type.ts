import type { Area } from "react-easy-crop";

type ImageEditorProps = {
  file: File;
  onCancel: () => void;
  onApply: (file: File) => void | Promise<void>;

  aspect?: number;
  maxSize?: number;
  quality?: number;
};

type CropArea = Area;

type CompressImageOptions = {
  maxSizeMB?: number;
  maxWidthOrHeight?: number;
  quality?: number;
};

export type { ImageEditorProps, CropArea, CompressImageOptions };
