"use client";

import type { UploadItem } from "../type";

import EmptyPickerState from "./empty-picker";
import PickerActions from "./picker-actions";
import PickerHeader from "./picker-header";
import UploadItemStatus from "./upload-status";
import UploadPreview from "./preview";
import UploadProgress from "./progress";

import { UploadPickerProps } from "./type";

import { SortableField } from "@/ui/sortable-field";

const MultiplePicker = ({
  variant,
  files,
  items,
  fileRef,
  loading = false,
  isDragging = false,
  progress = 0,
  onChoose,
  onChange,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  onUpload,
  onRemove,
  fieldArray,
  name,
  control,
}: UploadPickerProps) => {
  const fieldArrayFields = fieldArray?.fields ?? [];
  const hasFiles = fieldArrayFields.length > 0;

  const renderPreview = (
    item: UploadItem,
    index: number,
    remove: (index: number) => void,
  ) => {
    return (
      <div className="group relative min-w-0 overflow-hidden rounded-xl border border-border bg-secondary/30">
        <UploadPreview
          variant={variant}
          item={item}
          index={index}
          loading={loading}
          remove={remove}
        />

        <UploadItemStatus item={item} />
      </div>
    );
  };

  return (
    <div className="relative flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <PickerHeader
          variant={variant}
          count={fieldArrayFields.length}
          multiple
        />

        <PickerActions
          variant={variant}
          hasFiles={hasFiles}
          loading={loading}
          onChoose={onChoose}
          onUpload={onUpload}
          onRemove={() => onRemove()}
        />
      </div>

      {/* Progress */}
      {loading && <UploadProgress progress={progress} />}

      {/* Drop Zone */}
      <div
        className={`min-h-48 w-full rounded-lg border-2 border-dashed p-4 transition-colors ${
          isDragging ? "border-primary bg-primary/5" : "border-primary"
        }`}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        {hasFiles ? (
          <SortableField
            name={name}
            control={control}
            addable={false}
            removable={false}
            dragPosition="none"
            deletePosition="none"
            fieldArray={fieldArray}
            classes={{
              parent: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4",
              container: "relative p-1 border-0 min-w-0",
              content: "h-full",
            }}
            schema={{
              file: new File([], ""),
              preview: {
                url: "",
                filename: "",
              },
              progress: 0,
              status: "pending",
              error: "",
              id: 0,
            }}
            render={({ index, remove }) => {
              const item = items[index];

              if (!item) {
                return null;
              }

              return renderPreview(item, index, remove);
            }}
          />
        ) : (
          <div className="flex min-h-40 items-center justify-center">
            <EmptyPickerState variant={variant} onChoose={onChoose} />
          </div>
        )}
      </div>

      {/* File Input */}
      <input ref={fileRef} type="file" hidden multiple onChange={onChange} />
    </div>
  );
};

export default MultiplePicker;
