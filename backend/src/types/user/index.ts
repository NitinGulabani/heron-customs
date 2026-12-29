import { Role } from "@/generated/prisma/client";

type UserType = {
  id: number;
  organisationId: number;
  name: string;
  email: string;
  role: Role;
  timezone: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt?: Date | string;
  passwordHash?: string;
};

type PageResult<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
  skip: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type { UserType, PageResult };
