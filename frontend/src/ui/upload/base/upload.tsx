import { forwardRef, lazy, Suspense, useImperativeHandle, useRef } from "react";

import { useTheme } from "@/ui/theme";

import type { UploadProps, UploadRef } from "./type";
import UploadProvider from "./provider";

const AvatarUpload = lazy(() => import("../avatar/avatar-upload"));
const LogoUpload = lazy(() => import("../logo/logo-upload"));
const ImageUpload = lazy(() => import("../image/image-upload"));
const VideoUpload = lazy(() => import("../video/video-upload"));
const DocumentUpload = lazy(() => import("../document/document-upload"));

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
      <Suspense fallback={null}>{renderUpload()}</Suspense>
    </UploadProvider>
  );
});

Upload.displayName = "Upload";

export default Upload;
