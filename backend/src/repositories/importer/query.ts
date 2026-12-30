import type { Prisma } from "@/generated/prisma/client";

const importerSelectQuery = {
  id: true,
  name: true,
  country: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ImporterSelect;

export { importerSelectQuery };
