"use client";

import { ToastProvider } from "@/ui/toast";
import { AlertProvider } from "@/ui/alert";
import { ThemeProvider } from "@/ui";
import { route } from "@/config/routes";
import { theme } from "@/config/ui/theme";
import { ProviderContainerProps, ProviderUploadConfig } from "./type";
import { useUpload } from "@/hooks/upload";
import { uploadMap } from "@/config/upload";

const ProviderContainer = ({ children }: ProviderContainerProps) => {
  const upload = useUpload();

  const uploadConfig: ProviderUploadConfig = {
    targets: uploadMap,
    api: upload,
  };
  return (
    <ThemeProvider theme={theme} upload={uploadConfig} routes={route as any}>
      <ToastProvider>
        <AlertProvider>{children}</AlertProvider>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default ProviderContainer;
