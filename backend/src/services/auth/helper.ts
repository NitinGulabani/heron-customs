import { Role } from "@/generated/prisma/client";
import { permissionsForRole } from "@/config/permission";
import { AuthUser } from "@/types/auth";

type UserRecord = {
  id: number;
  organisationId: number;
  name: string;
  email: string;
  role: Role;
  timezone: string;
  isActive: boolean;
  createdAt: Date | string;
};

const toAuthUser = (user: UserRecord): AuthUser => {
  return {
    id: user.id,
    organisationId: user.organisationId,
    name: user.name,
    email: user.email,
    role: user.role,
    timezone: user.timezone,
    isActive: user.isActive,
    permissions: permissionsForRole(user.role),
    createdAt: user.createdAt,
  };
};

export { toAuthUser };
