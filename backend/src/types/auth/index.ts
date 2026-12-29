import { Role } from "@/generated/prisma/client";

type AuthUser = {
  id: number;
  organisationId: number;
  name: string;
  email: string;
  role: Role;
  timezone: string;
  isActive: boolean;
  permissions: string[];
  createdAt: Date | string;
};

type AuthToken = {
  id: number;
  tokenCode: string;
  user: AuthUser;
  issuedAt: Date | string;
  expiresAt: Date | string;
  tokenType: "access" | "refresh";
};

export type { AuthUser, AuthToken };
