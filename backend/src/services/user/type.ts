import { CreateType, UpdateType } from "@/types/api/service";
import { CreateUserDto, UpdateUserDto } from "@/schemas/user-management/user";
import { AuthToken } from "@/types/auth";

type CreateUserType = CreateType & {
  data: CreateUserDto;
};

type UpdateUserType = UpdateType & {
  data: UpdateUserDto;
  auth?: AuthToken | null; // the session that makes the change
};

export type { CreateUserType, UpdateUserType };
