import { SignatureResponse, UploadResponse } from "@/hooks/upload";
import { UploadConfig } from "@/ui/type";
import { ReactNode } from "react";

type ProviderContainerProps = {
  children: ReactNode;
};

type ProviderUploadConfig = UploadConfig<SignatureResponse, UploadResponse>;

export type { ProviderContainerProps, ProviderUploadConfig };
