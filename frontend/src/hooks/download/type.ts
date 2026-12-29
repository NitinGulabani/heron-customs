type DownloadType = "quotation" | "invoice";

type DownloadOptions = {
  id?: number | string;
};

export type { DownloadOptions, DownloadType };
