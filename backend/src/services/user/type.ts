import { CreateType, UpdateType } from "@/types/api/service";
import { CreateUserDto, UpdateUserDto } from "@/schemas/user-management/user";

type CreateUserType = CreateType & {
  data: CreateUserDto;
};

type UpdateUserType = UpdateType & {
  data: UpdateUserDto;
};

export type { CreateUserType, UpdateUserType };
