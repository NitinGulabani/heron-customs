"use client";

import { MouseEvent, useRef } from "react";

import { Icon } from "@/ui";
import { InputError } from "@/ui/input/error";
import { ImageRef } from "@/ui/image/type";
import { useUploadContext } from "@/ui/upload/base/hook";

import ImageTemplateEmpty from "./empty";
import ImageTemplatePreview from "./preview";
import { ImageTemplateProps } from "./type";

const ImageTemplate = ({ className = "" }: ImageTemplateProps) => {
  const {
    previews,
    files,
    error,
    isDragging,
    isGenerating,
    isUploading,
    isCheckingStatus,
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
  const file = files[0];
  const isLoading = isGenerating || isUploading || isCheckingStatus;

  /*
  |--------------------------------------------------------------------------
  | Handlers
  |--------------------------------------------------------------------------
  */

  const handleChoose = (event: MouseEvent) => {
    event.stopPropagation();

    if (!isLoading) {
      onChoose();
    }
  };

  const handleEdit = (event: MouseEvent) => {
    event.stopPropagation();

    if (!isLoading && file) {
      onEdit(file);
    }
  };

  const handlePreview = (event: MouseEvent) => {
    event.stopPropagation();

    if (!isLoading) {
      imageRef.current?.openPreview();
    }
  };

  const handleRemove = (event: MouseEvent) => {
    event.stopPropagation();

    if (!isLoading) {
      onRemove();
    }
  };

  const handleOpen = () => {
    if (!isLoading && !preview?.url) {
      onChoose();
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <div className={`${className} h-full`}>
      <div
        onClick={handleOpen}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={[
          "group relative flex aspect-square w-full h-full cursor-pointer items-center justify-center overflow-hidden rounded-lg border bg-neutral-800/30 transition",
          preview?.url ? "border-border" : "border-dashed border-border",
          isDragging && "border-primary ring-2 ring-primary/20",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={onFileChange}
        />

        {isLoading ? (
          <Icon icon="loader" className="size-5 animate-spin text-white" />
        ) : preview?.url ? (
          <ImageTemplatePreview
            imageRef={imageRef}
            url={preview.url}
            filename={preview.filename ?? file?.name}
            canEdit={Boolean(file)}
            onPreview={handlePreview}
            onChoose={handleChoose}
            onEdit={handleEdit}
            onRemove={handleRemove}
          />
        ) : (
          <ImageTemplateEmpty isDragging={isDragging} />
        )}
      </div>

      {error && <InputError error={error} />}
    </div>
  );
};

export default ImageTemplate;
