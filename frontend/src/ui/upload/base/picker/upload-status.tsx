"use client";

import { Icon } from "@/ui/icon";

import { UploadItemStatusProps } from "./type";

const UploadItemStatus = ({ item }: UploadItemStatusProps) => {
  const { status, progress } = item;

  if (status === "uploading") {
    return (
      <div className="absolute inset-x-0 bottom-0 bg-black/70 p-2">
        <div className="mb-1 flex justify-between text-xs text-white">
          <span>Uploading...</span>
          <span>{Math.round(progress)}%</span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-neutral-700">
          <div className="h-full transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>
    );
  }

  if (status === "uploaded") {
    return (
      <></>
      // <div className="absolute left-2 top-2 flex size-6 items-center justify-center rounded-full bg-green-500">
      //   <Icon icon="check" className="size-4 text-white" />
      // </div>
    );
  }

  if (status === "error") {
    return <div className="absolute inset-x-0 bottom-0 bg-red-500/80 px-2 py-1 text-xs text-white">{item.error ?? "Upload failed"}</div>;
  }

  return null;
};

export default UploadItemStatus;
