import { Icon } from "@/ui";

import { DocumentTemplateEmptyProps } from "./type";

const DocumentTemplateEmpty = ({ isDragging }: DocumentTemplateEmptyProps) => {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-background">
        <Icon icon={isDragging ? "cloudUpload" : "fileText"} className="size-5 text-neutral-400" />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{isDragging ? "Drop the file here" : "Attach a document"}</p>

        <p className="text-xs text-muted-foreground">{isDragging ? "Release to add it" : "PDF or image. Click or drop a file."}</p>
      </div>
    </div>
  );
};

export default DocumentTemplateEmpty;
