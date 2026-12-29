import { IconButton, Image } from "@/ui";

import { ImageTemplatePreviewProps } from "./type";

const ImageTemplatePreview = ({ imageRef, url, filename, canEdit, onPreview, onChoose, onEdit, onRemove }: ImageTemplatePreviewProps) => {
  return (
    <>
      <Image ref={imageRef} src={url} alt={filename} title={filename} preview previewOverlay={false} className="h-full w-full object-cover" />

      <div className="absolute inset-0 z-20 flex items-center justify-center gap-1 bg-black/40 opacity-0 transition group-hover:opacity-100">
        <IconButton type="button" icon="fullscreen" title="Preview image" size="sm" onClick={onPreview} className="size-6 p-1" />

        <IconButton type="button" icon="camera" title="Choose another image" size="sm" onClick={onChoose} className="size-6 p-1" />

        <IconButton type="button" icon="crop" title="Crop image" size="sm" onClick={onEdit} disabled={!canEdit} className="size-6 p-1" />

        <IconButton type="button" icon="trash" title="Remove image" size="sm" onClick={onRemove} className="size-6 p-1" />
      </div>
    </>
  );
};

export default ImageTemplatePreview;
