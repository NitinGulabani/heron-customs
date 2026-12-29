"use client";

import { MouseEvent } from "react";

import { Avatar, Icon } from "@/ui";
import { InputError } from "@/ui/input/error";
import { useUploadContext } from "@/ui/upload/base/hook";

import { AvatarTemplateProps } from "./type";

const AvatarTemplate = ({ className = "" }: AvatarTemplateProps) => {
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
    fileInputRef,
  } = useUploadContext();

  const preview = previews[0];
  const file = files[0];

  const isLoading = isGenerating || isUploading || isCheckingStatus;

  const handleChoose = (event: MouseEvent) => {
    event.stopPropagation();

    if (!isLoading) {
      onChoose();
    }
  };

  const handleRemove = (event: MouseEvent) => {
    event.stopPropagation();

    if (!isLoading) {
      onRemove();
    }
  };

  return (
    <div className={className}>
      <div
        onClick={handleChoose}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={[
          "group flex min-h-[220px] w-full cursor-pointer flex-col items-center justify-center gap-3  p-5 transition-colors",
          //   "border-border hover:border-primary hover:bg-primary/5",
          //   isDragging && "border-primary bg-primary/5 ring-2 ring-primary/10",
          isLoading && "pointer-events-none",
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

        <div className="relative">
          {isLoading ? (
            <div className="flex size-24 items-center justify-center rounded-full bg-muted">
              <Icon
                icon="loader"
                className="size-6 animate-spin text-muted-foreground"
              />
            </div>
          ) : (
            <>
              <Avatar
                src={preview?.url}
                alt="Profile picture"
                name="Profile"
                size="xl"
              />

              <div className="absolute bottom-0 right-0 flex size-8 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-sm">
                <Icon icon="edit" className="size-3.5" />
              </div>
            </>
          )}
        </div>

        <div className="text-center">
          <p className="text-sm font-medium">
            {isLoading
              ? "Processing image..."
              : preview?.url
                ? "Change Profile Picture"
                : "Upload Profile Picture"}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {isDragging
              ? "Drop your image here"
              : "Click to upload or drag and drop"}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">JPG, PNG or WEBP</p>

          {preview?.url && file && !isLoading && (
            <button
              type="button"
              onClick={handleRemove}
              className="mt-2 text-xs text-danger hover:underline"
            >
              Remove photo
            </button>
          )}
        </div>
      </div>

      {error && <InputError error={error} />}
    </div>
  );
};

export default AvatarTemplate;
