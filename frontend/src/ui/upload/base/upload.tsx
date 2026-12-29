"use client";

import dynamic from "next/dynamic";
import { forwardRef, useImperativeHandle, useRef } from "react";

import { useTheme } from "@/ui/theme";

import type { UploadProps, UploadRef } from "./type";
import UploadProvider from "./provider";

const AvatarUpload = dynamic(() => import("../avatar/avatar-upload"), {
  ssr: false,
});

const LogoUpload = dynamic(() => import("../logo/logo-upload"), {
  ssr: false,
});

const ImageUpload = dynamic(() => import("../image/image-upload"), {
  ssr: false,
});

const VideoUpload = dynamic(() => import("../video/video-upload"), {
  ssr: false,
});

const DocumentUpload = dynamic(() => import("../document/document-upload"), {
  ssr: false,
});

const Upload = forwardRef<UploadRef, UploadProps>(({ target, name, control, onUpload, onRemove, template: Template }, ref) => {
  const { upload } = useTheme();

  const providerRef = useRef<UploadRef>(null);

  const config = upload?.targets[target];

  useImperativeHandle(
    ref,
    () => ({
      upload: () => providerRef.current?.upload() ?? Promise.resolve(true),
    }),
    [],
  );

  if (!config) {
    return null;
  }

  const renderUpload = () => {
    if (Template) {
      return <Template />;
    }

    switch (config.variant) {
      case "avatar":
        return <AvatarUpload />;

      case "logo":
        return <LogoUpload />;

      case "image":
        return <ImageUpload />;

      case "video":
        return <VideoUpload />;

      case "document":
        return <DocumentUpload />;

      default:
        return null;
    }
  };

  return (
    <UploadProvider ref={providerRef} target={target} name={name} control={control} onUpload={onUpload} onRemove={onRemove}>
      {renderUpload()}
    </UploadProvider>
  );
});

Upload.displayName = "Upload";

export default Upload;
