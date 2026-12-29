import { IconKey } from "@/ui/icon/type";

const extension = (name?: string | null) => {
  const file = name?.toLowerCase().split("?")[0] ?? "";
  const match = file.match(/\.([a-z0-9]+)$/);

  return match?.[1] ?? "";
};

const isImage = (name?: string | null) => {
  return ["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg"].includes(extension(name));
};

const documentIcon = (name?: string | null): IconKey => {
  const ext = extension(name);

  if (ext === "pdf") return "pdf";
  if (["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg"].includes(ext)) return "fileImage";
  if (ext === "xls" || ext === "xlsx" || ext === "csv") return "excel";
  if (ext === "mp4" || ext === "mov" || ext === "webm") return "video";

  return "file";
};

const fileLabel = (name?: string | null) => {
  const ext = extension(name);

  return ext ? ext.toUpperCase() : "File";
};

const canDownload = (name?: string | null) => {
  return ["pdf", "doc", "docx", "xls", "xlsx", "csv", "ppt", "pptx", "zip", "rar", "7z"].includes(extension(name));
};

export { canDownload, documentIcon, fileLabel, isImage };
