import type { DeclarationStatus, Prisma } from "@/generated/prisma/client";

// The only states in which values and goods lines can change
const isEditable = (status: DeclarationStatus) => {
  return status === "RECEIVED" || status === "RETURNED";
};

const toConfidence = (json: Prisma.JsonValue): Record<string, number> => {
  if (!json || typeof json !== "object" || Array.isArray(json)) return {};

  return Object.fromEntries(
    Object.entries(json).filter((entry): entry is [string, number] => typeof entry[1] === "number"),
  );
};

const toEditedFields = (json: Prisma.JsonValue): string[] => {
  return Array.isArray(json) ? json.filter((field) => typeof field === "string") : [];
};

export { isEditable, toConfidence, toEditedFields };
