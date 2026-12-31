import { LoginDto, RefreshTokenDto } from "@/schemas/user-management/auth";
import { AuthToken, AuthUser } from "@/types/auth";

type LoginAuthType = {
  data: LoginDto;
  ip: string;
};

type RefreshAuthType = {
  data: RefreshTokenDto;
};

type MeType = {
  user?: AuthUser | null;
};

type LogoutType = {
  auth?: AuthToken | null;
};

export type { LoginAuthType, RefreshAuthType, MeType, LogoutType };
