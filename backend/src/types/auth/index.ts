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

// What decides which declarations someone sees. The worker has no session, only
// the saved user.
type Viewer = Pick<AuthUser, "id" | "organisationId" | "role">;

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

export type { AuthUser, Viewer, AuthToken, PartnerKey };
