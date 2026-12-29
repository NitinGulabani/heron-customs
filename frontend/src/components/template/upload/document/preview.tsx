import { Icon, IconButton, Image } from "@/ui";

import { DocumentTemplatePreviewProps } from "./type";

const DocumentTemplatePreview = ({ url, filename, kind, onOpen, onChoose, onRemove }: DocumentTemplatePreviewProps) => {
  const icon = kind === "pdf" ? "pdf" : kind === "image" ? "fileImage" : "file";

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      {kind === "image" ? (
        <div className="size-10 shrink-0 overflow-hidden rounded-md">
          <Image src={url} alt={filename} className="size-full object-cover" radius="xs" />
        </div>
      ) : (
        <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-background">
          <Icon icon={icon} className="size-5 text-neutral-400" />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground" title={filename}>
          {filename || "Attachment"}
        </p>

        <p className="text-xs text-muted-foreground">Attached</p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <IconButton type="button" icon="fullscreen" title="Open attachment" size="sm" onClick={onOpen} />

        <IconButton type="button" icon="upload" title="Choose another file" size="sm" onClick={onChoose} />

        <IconButton type="button" icon="trash" title="Remove attachment" size="sm" onClick={onRemove} />
      </div>
    </div>
  );
};

export default DocumentTemplatePreview;
