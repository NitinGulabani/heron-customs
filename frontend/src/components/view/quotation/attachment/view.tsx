import { Button, Detail, Icon, Image, Section } from "@/ui";

import { canDownload, documentIcon, fileLabel, isImage } from "./helper";
import { AttachmentInformationProps } from "./type";

const AttachmentInformation = ({ url, name }: AttachmentInformationProps) => {
  const fileName = name || "Attachment";
  const image = Boolean(url && (isImage(name) || isImage(url)));
  const downloadable = canDownload(name) || canDownload(url);

  const handleDownload = () => {
    if (!url) {
      return;
    }

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.click();
  };

  return (
    <Section title="Attachment">
      {!url ? (
        <Detail label="File" value={null} />
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <a href={url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-3">
            {image ? (
              <Image
                src={url}
                alt={fileName}
                title={fileName}
                preview
                className="size-16 shrink-0 object-cover"
                radius="md"
              />
            ) : (
              <div className="flex size-16 shrink-0 items-center justify-center rounded-md bg-secondary">
                <Icon icon={documentIcon(name || url)} size={28} />
              </div>
            )}

            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{fileName}</p>
              <p className="text-xs text-muted-foreground">{fileLabel(name || url)}</p>
            </div>
          </a>

          {downloadable ? (
            <Button type="button" variant="outline" size="sm" icon="download" label="Download" onClick={handleDownload} />
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon="eye"
              label="View"
              onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
            />
          )}
        </div>
      )}
    </Section>
  );
};

export default AttachmentInformation;
