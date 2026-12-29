import { UploadContext } from "@/ui/upload";

type SignatureContext = {
  id: number;
  token: string;
  url: string;
}[];

type SignatureResponse = UploadContext & {
  data: SignatureContext;
};

type UploadResponse = UploadContext & {
  data: void;
};

type StatusResponse = UploadContext & {
  data: unknown;
};

type RemoveResponse = UploadContext & {
  data: unknown;
};

export type { SignatureContext, SignatureResponse, UploadResponse, StatusResponse, RemoveResponse };
