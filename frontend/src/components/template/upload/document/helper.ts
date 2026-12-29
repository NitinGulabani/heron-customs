import { DocumentKind } from "./type";

const documentKind = (filename?: string, mime?: string): DocumentKind => {
  const name = filename?.toLowerCase() ?? "";

  if (mime?.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/.test(name)) {
    return "image";
  }

  if (mime === "application/pdf" || name.endsWith(".pdf")) {
    return "pdf";
  }

  return "file";
};

const acceptTypes = (allows: unknown) => {
  if (!Array.isArray(allows) || allows.length === 0) {
    return undefined;
  }

  return allows.join(",");
};

export { documentKind, acceptTypes };
