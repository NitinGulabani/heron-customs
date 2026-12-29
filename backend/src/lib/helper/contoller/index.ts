import { AuthUser } from "@/types/auth";

export const withOrganisation = <T extends object>(data: T, user: AuthUser) => ({
  ...data,
  organisationId: user.organisationId,
});
