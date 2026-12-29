import { Icon } from "@/ui";

import { ImageTemplateEmptyProps } from "./type";

const ImageTemplateEmpty = ({ isDragging }: ImageTemplateEmptyProps) => {
  return (
    <div className="flex flex-col items-center gap-2 px-4 text-center">
      <Icon
        icon={isDragging ? "cloudUpload" : "fileImage"}
        className="size-8 text-neutral-400"
      />
      {/* 
      <span className="text-sm text-neutral-200">{isDragging ? "Drop image here" : "Choose image"}</span>

      <span className="text-xs text-neutral-500">{isDragging ? "Release to add the image" : "Click or drop an image"}</span> */}
    </div>
  );
};

export default ImageTemplateEmpty;
