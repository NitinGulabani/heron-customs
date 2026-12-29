import type { Prisma } from "@/generated/prisma/client";

const userSelectQuery = {
  id: true,
  organisationId: true,
  email: true,
  name: true,
  role: true,
  timezone: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export { userSelectQuery };
