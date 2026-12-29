import { CreateUserDto } from "@/schemas/user-management/user";
import { CreateContext } from "@/types/api/controller";

type CreateUserContext = CreateContext & {
  data: CreateUserDto;
};

export type { CreateUserContext };
