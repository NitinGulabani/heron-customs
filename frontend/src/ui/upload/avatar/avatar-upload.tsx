"use client";

import { Avatar } from "../../avatar";
import { Button, IconButton } from "../../button";

import { useUploadContext } from "../base/hook";

const AvatarUpload = () => {
  const { items, previews, isDragging, onChoose, onFileChange, onDragEnter, onDragOver, onDragLeave, onDrop, onUpload, onRemove, fileInputRef } =
    useUploadContext();

  const displayData = previews[0];

  const hasFile = items.length > 0;

  return (
    <div
      className={`relative rounded-lg border-2 border-dashed bg-white/10 p-4 ${isDragging ? "border-primary" : "border-neutral-800"}`}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input ref={fileInputRef} type="file" hidden accept="image/*" onChange={onFileChange} />

      <div className="flex flex-col items-center justify-around gap-3 rounded p-2 md:justify-between">
        <div className="flex items-center justify-center">
          <Avatar alt={displayData?.filename} src={displayData?.url} name="A" className="mr-3 h-25 w-25" size="xl" />
        </div>

        <span className="text-sm">{displayData?.filename ?? "Choose avatar"}</span>

        <div className="flex items-center gap-1">
          <IconButton icon="fileImage" iconClassName="text-yellow-500" onClick={onChoose} title="Choose file" />

          <Button label="Upload" className="px-6 text-sm md:w-40" type="button" icon="cloudUpload" onClick={onUpload} disabled={!hasFile} />

          <IconButton icon="trash" className="text-red-400" onClick={() => onRemove()} disabled={!hasFile} title="Remove" />
        </div>
      </div>
    </div>
  );
};

export default AvatarUpload;
