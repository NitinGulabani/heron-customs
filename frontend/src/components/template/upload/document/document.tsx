"use client";

import { MouseEvent } from "react";

import { Icon } from "@/ui";
import { InputError } from "@/ui/input/error";
import { useUploadContext } from "@/ui/upload/base/hook";

import DocumentTemplateEmpty from "./empty";
import { acceptTypes, documentKind } from "./helper";
import DocumentTemplatePreview from "./preview";
import { DocumentTemplateProps } from "./type";

const DocumentTemplate = ({ className = "" }: DocumentTemplateProps) => {
  const {
    previews,
    files,
    items,
    error,
    config,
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
  const file = files[0] ?? items[0]?.file;
  const filename = preview?.filename || file?.name;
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

  const handleOpen = (event: MouseEvent) => {
    event.stopPropagation();

    if (!isLoading && preview?.url) {
      window.open(preview.url, "_blank", "noopener,noreferrer");
    }
  };

  const handleRemove = (event: MouseEvent) => {
    event.stopPropagation();

    if (!isLoading) {
      onRemove();
    }
  };

  const handlePicker = () => {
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
    <div className={className}>
      <div
        onClick={handlePicker}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={[
          "flex min-h-16 cursor-pointer items-center rounded-lg border bg-secondary/20 px-4 py-3 transition",
          preview?.url ? "border-border" : "border-dashed border-border",
          isDragging && "border-primary ring-2 ring-primary/20",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <input ref={fileInputRef} type="file" accept={acceptTypes(config.allows)} hidden onChange={onFileChange} />

        {isLoading ? (
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Icon icon="loader" className="size-5 animate-spin" />
            <span>Uploading attachment</span>
          </div>
        ) : preview?.url ? (
          <DocumentTemplatePreview
            url={preview.url}
            filename={filename}
            kind={documentKind(filename, file?.type)}
            onOpen={handleOpen}
            onChoose={handleChoose}
            onRemove={handleRemove}
          />
        ) : (
          <DocumentTemplateEmpty isDragging={isDragging} />
        )}
      </div>

      {error && <InputError error={error} />}
    </div>
  );
};

export default DocumentTemplate;
