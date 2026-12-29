import { UploadType } from "@/types/upload";
import { UploadItem } from "@/ui/upload/base/type";

const parseUpload = (upload?: UploadType | null) => {
  if (!upload) {
    return null;
  }

  return {
    id: Number(upload.id),
    url: upload.url,
    originalName: upload.originalName,
  };
};

export { parseUpload };
