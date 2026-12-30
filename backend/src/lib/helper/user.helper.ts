import { Unauthorized } from "@/exceptions";
import { AuthUser } from "@/types/auth";

const requireUser = (user?: AuthUser | null): AuthUser => {
  if (!user?.organisationId) {
    throw new Unauthorized("Unauthorized user access");
  }

  return user;
};

export { requireUser };
