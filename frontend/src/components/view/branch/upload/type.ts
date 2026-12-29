type UploadInformationProps = {
  qrUrl?: string | null;
  qrName?: string | null;
  signatureUrl?: string | null;
  signatureName?: string | null;
};

type UploadPreviewProps = {
  title: string;
  url?: string | null;
  name?: string | null;
};

export type { UploadInformationProps, UploadPreviewProps };
