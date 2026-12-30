import { useEffect, useState } from "react";

import { useApi } from "@/hooks";
import { Loader } from "@/ui";

type InvoicePreviewProps = {
  id: string;
  fileName: string;
};

/** The PDF needs the sign-in token, so it is fetched first and shown from memory. */
const InvoicePreview = ({ id, fileName }: InvoicePreviewProps) => {
  const [url, setUrl] = useState<string | null>(null);

  const { response, isLoading, isError } = useApi({
    endpoint: "declaration.file",
    params: { id },
    config: { responseType: "blob" },
  });

  const file: unknown = response?.data;

  useEffect(() => {
    if (!(file instanceof Blob)) return;

    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  if (isLoading) {
    return <Loader />;
  }

  if (isError || !url) {
    return <p className="text-sm text-danger">The invoice could not be loaded.</p>;
  }

  return (
    <div className="space-y-2">
      <a href={url} download={fileName} className="text-sm underline">
        Download {fileName}
      </a>
      <iframe
        src={url}
        title={fileName}
        className="h-[75vh] w-full rounded-md border border-border"
      />
    </div>
  );
};

export { InvoicePreview };
