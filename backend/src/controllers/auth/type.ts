import { LoginDto, RefreshTokenDto } from "@/schemas/user-management/auth";
import { RequestContext } from "@/types/system";

type LoginContext = RequestContext & {
  data: LoginDto;
};

type RefreshTokenContext = RequestContext & {
  data: RefreshTokenDto;
};

export type { LoginContext, RefreshTokenContext };
