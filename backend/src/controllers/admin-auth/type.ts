import { LoginDto } from "@/schemas/user-management/admin-auth";
import { RequestContext } from "@/types/system";

type LoginContext = RequestContext & {
  data: LoginDto;
};

export type { LoginContext };
