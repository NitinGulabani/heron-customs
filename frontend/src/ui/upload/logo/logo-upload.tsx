"use client";

import { useRef } from "react";

import { Icon, IconButton, Image } from "@/ui";

import { ImageRef } from "@/ui/image/type";
import { useUploadContext } from "../base/hook";

const LogoUpload = () => {
  const {
    previews,
    files,
    isUploading,
    isDragging,
    onChoose,
    onFileChange,
    onDragEnter,
    onDragOver,
    onDragLeave,
    onDrop,
    onRemove,
    onEdit,
    fileInputRef,
  } = useUploadContext();

  const imageRef = useRef<ImageRef>(null);

  const preview = previews[0];

  const handleChoose = (event: React.MouseEvent) => {
    event.stopPropagation();

    if (!isUploading) {
      onChoose();
    }
  };

  const handleEdit = (event: React.MouseEvent) => {
    event.stopPropagation();

    if (!isUploading && files[0]) {
      onEdit(files[0]);
    }
  };

  const handlePreview = (event: React.MouseEvent) => {
    event.stopPropagation();

    if (!isUploading) {
      imageRef.current?.openPreview();
    }
  };

  return (
    <div
      onClick={() => onChoose()}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={[
        "group relative flex h-24 w-24 cursor-pointer items-center justify-center",
        "overflow-hidden rounded-full border border-border",
        "bg-neutral-800/30 transition",
        isDragging && "border-primary ring-2 ring-primary/20",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={onFileChange} />

      {isUploading ? (
        <div className="flex h-full w-full items-center justify-center bg-neutral-800/20">
          <Icon icon="loader" className="size-5 animate-spin text-white" />
        </div>
      ) : preview?.url ? (
        <>
          <Image ref={imageRef} src={preview.url} className="h-full w-full object-cover" preview previewOverlay={false} />

          <div className="absolute  inset-0 z-20 flex items-center justify-center  rounded-full bg-black/40 opacity-0 transition group-hover:opacity-100">
            <IconButton
              type="button"
              icon="fullscreen"
              title="Preview logo"
              size="sm"
              onClick={handlePreview}
              disabled={isUploading}
              className="size-6 p-1"
            />
            <IconButton
              type="button"
              icon="camera"
              title="Choose another logo"
              size="sm"
              onClick={handleChoose}
              disabled={isUploading}
              className="size-6 p-1"
            />

            <IconButton
              type="button"
              icon="crop"
              title="Crop logo"
              size="sm"
              onClick={handleEdit}
              disabled={isUploading || !files[0]}
              className="size-6 p-1"
            />
          </div>
        </>
      ) : (
        <Icon icon="fileImage" className="size-6 text-neutral-400" />
      )}
    </div>
  );
};

export default LogoUpload;
