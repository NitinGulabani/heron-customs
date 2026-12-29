import { CreateUserDto, UpdateUserDto } from "@/schemas/user-management/user";
import {
  CreateParams,
  FindParams,
  UpdateManyParams,
  UpdateParams,
} from "@/types/api/repository";

type FindUserByEmailParams = FindParams & {
  email: string;
};

type CreateUserParams = Omit<CreateParams, "data"> & {
  data: CreateUserDto;
};

type UpdateUserParams = Omit<UpdateParams, "data"> & {
  data: UpdateUserDto;
};

type UpdateUserStatusParams = Omit<UpdateParams, "data"> & {
  isActive: boolean;
};

type UpdateUsersStatusParams = Omit<UpdateManyParams, "data"> & {
  isActive: boolean;
};

export type {
  CreateUserParams,
  UpdateUserParams,
  FindUserByEmailParams,
  UpdateUserStatusParams,
  UpdateUsersStatusParams,
};
