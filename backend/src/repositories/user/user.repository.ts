import { QueryType } from "@/enums/database";

import { create, find, findById, remove, update } from "@/providers/database";

import {
  CreateManyParams,
  CreateParams,
  FindByIdParams,
  FindParams,
  RemoveManyParams,
  RemoveParams,
  UpdateManyParams,
  UpdateParams,
} from "@/types/api/repository";

import { User } from "@/models";
import { PageResult, UserType } from "@/types/user";
import { userSelectQuery } from "./query";

import {
  FindUserByEmailParams,
  UpdateUserStatusParams,
  UpdateUsersStatusParams,
} from "./type";

// Every method leaves out passwordHash unless the caller selects it

const createUser = async ({
  data,
  select = userSelectQuery,
  ...options
}: CreateParams) => {
  return create({
    model: User,
    data,
    select,
    ...options,
  }) as Promise<UserType>;
};

const createUsers = async ({ data, ...options }: CreateManyParams) => {
  return create({
    model: User,
    data,
    type: QueryType.MULTIPLE,
    ...options,
  });
};

const findUserById = async ({
  id,
  select = userSelectQuery,
  ...options
}: FindByIdParams) => {
  return findById({
    model: User,
    id,
    select,
    ...options,
  }) as Promise<UserType | null>;
};

const findUser = async ({
  condition = {},
  select = userSelectQuery,
  ...options
}: FindParams) => {
  return find({
    model: User,
    condition,
    select,
    ...options,
  }) as Promise<UserType | PageResult<UserType> | null>;
};

const findUsers = async ({
  condition = {},
  select = userSelectQuery,
  ...options
}: FindParams) => {
  return find({
    model: User,
    condition,
    select,
    ...options,
    type: QueryType.MULTIPLE,
  }) as Promise<PageResult<UserType>>;
};

const findUserByEmail = async ({
  email,
  condition = {},
  select = userSelectQuery,
  ...options
}: FindUserByEmailParams) => {
  return find({
    model: User,
    select,
    condition: {
      email,
      ...condition,
    },
    ...options,
  }) as Promise<UserType | null>;
};

const updateUser = async ({
  id,
  data,
  condition = {},
  select = userSelectQuery,
  ...options
}: UpdateParams) => {
  return update({
    model: User,
    select,
    prevent: false, // people with sessions or history can still be deactivated
    condition: {
      id,
      ...condition,
    },
    data,
    ...options,
  }) as Promise<UserType>;
};

const updateUsers = async ({
  condition,
  data,
  ...options
}: UpdateManyParams) => {
  return update({
    model: User,
    condition,
    data,
    type: QueryType.MULTIPLE,
    ...options,
  });
};

const updateUserStatus = async ({
  id,
  isActive,
  condition = {},
  ...options
}: UpdateUserStatusParams) => {
  return update({
    model: User,
    select: userSelectQuery,
    prevent: false,
    condition: {
      id,
      ...condition,
    },
    data: {
      isActive,
    },
    ...options,
  }) as Promise<UserType>;
};

const updateUsersStatus = async ({
  condition,
  isActive,
  ...options
}: UpdateUsersStatusParams) => {
  return update({
    model: User,
    condition,
    data: {
      isActive,
    },
    type: QueryType.MULTIPLE,
    ...options,
  });
};

const removeUser = async ({ id, condition = {}, ...options }: RemoveParams) => {
  return remove({
    model: User,
    condition: {
      id,
      ...condition,
    },
    force: true,
    cascade: false,
    prevent: false,
    ...options,
  });
};

const removeUsers = async ({ condition, ...options }: RemoveManyParams) => {
  return remove({
    model: User,
    condition,
    type: QueryType.MULTIPLE,
    force: true,
    cascade: false,
    prevent: false,
    ...options,
  });
};

const UserRepository = {
  create: createUser,
  createMany: createUsers,

  find: findUsers,
  findOne: findUser,
  findById: findUserById,
  findByEmail: findUserByEmail,

  update: updateUser,
  updateMany: updateUsers,
  updateStatus: updateUserStatus,
  updateStatuses: updateUsersStatus,

  remove: removeUser,
  removeMany: removeUsers,
};

export default UserRepository;
