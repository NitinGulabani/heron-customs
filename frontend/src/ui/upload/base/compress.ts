import imageCompression from "browser-image-compression";

import type { CompressImageOptions } from "./type";

const compressImage = async (file: File, options: CompressImageOptions = {}) => {
  return imageCompression(file, {
    maxSizeMB: options.maxSizeMB ?? 0.1,
    maxWidthOrHeight: options.maxWidthOrHeight ?? 1000,
    initialQuality: options.quality ?? 0.7,
    fileType: "image/webp",
    useWebWorker: true,
  });
};

export { compressImage };
