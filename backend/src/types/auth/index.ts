import { ApiAccess, Role } from "@/generated/prisma/client";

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

// A partner system that signed in with an API key
type PartnerKey = {
  id: number;
  organisationId: number;
  name: string;
  access: ApiAccess;
};

export type { AuthUser, AuthToken, PartnerKey };
