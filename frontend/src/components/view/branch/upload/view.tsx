import { Detail, Image, Section } from "@/ui";

import { UploadInformationProps, UploadPreviewProps } from "./type";

const UploadPreview = ({ title, url, name }: UploadPreviewProps) => {
  return (
    <Section title={title}>
      {!url ? (
        <Detail label="File" value={null} />
      ) : (
        <div className="flex min-w-0 items-center gap-3">
          <Image
            src={url}
            alt={name || title}
            title={name || title}
            preview
            className="size-24 shrink-0 object-contain"
            radius="md"
          />

          <p className="truncate text-sm font-medium">{name || title}</p>
        </div>
      )}
    </Section>
  );
};

const UploadInformation = ({
  qrUrl,
  qrName,
  signatureUrl,
  signatureName,
}: UploadInformationProps) => {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <UploadPreview title="Account QR Code" url={qrUrl} name={qrName} />

      <UploadPreview
        title="Authorized Signature"
        url={signatureUrl}
        name={signatureName}
      />
    </div>
  );
};

export default UploadInformation;
