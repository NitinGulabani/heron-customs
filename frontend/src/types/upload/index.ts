import { BaseType } from "../shared";

type UploadType = BaseType & {
  name: string;
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  path: string;
  url?: string | null;
};

export type { UploadType };
