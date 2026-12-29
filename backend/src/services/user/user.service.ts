import {
  DetailType,
  ListType,
  RemoveType,
  SearchType,
  StatusType,
} from "@/types/api/service";

import { QueryType } from "@/enums/database";
import { Conflict, NotFound, Unauthorized } from "@/exceptions";
import { hashPassword } from "@/lib/generator";
import { UserRepository, userSelectQuery } from "@/repositories/user";
import userMessages from "@/messages/user";
import { CreateUserType, UpdateUserType } from "./type";

const { MULTIPLE } = QueryType;
const userRepo = UserRepository;

const organisationCondition = (user?: { organisationId: number } | null) => {
  if (!user?.organisationId) {
    throw new Unauthorized("Unauthorized user access");
  }

  return {
    organisationId: user.organisationId,
  };
};

const create = async ({ data, user }: CreateUserType) => {
  const { exists } = userMessages.create;
  const condition = organisationCondition(user);

  const existing = await userRepo.findByEmail({
    email: data.email,
  });

  if (existing) {
    throw new Conflict(exists.email);
  }

  return userRepo.create({
    data: {
      organisationId: condition.organisationId,
      name: data.name,
      email: data.email,
      passwordHash: await hashPassword(data.password),
      role: data.role,
      timezone: data.timezone,
      isActive: data.isActive ?? true,
    },
  });
};

const list = async ({ query = {}, user }: ListType) => {
  const condition = organisationCondition(user);

  return userRepo.find({
    condition,
    query,
    search: ["name", "email"],
    select: userSelectQuery,
  });
};

const search = async ({ query = {}, user }: SearchType) => {
  return list({ query, user });
};

const detail = async ({ id, user }: DetailType) => {
  const { notFound } = userMessages.detail;
  const condition = organisationCondition(user);

  const record = await userRepo.findById({
    id,
    condition,
    select: userSelectQuery,
  });

  if (!record) {
    throw new NotFound(notFound);
  }

  return record;
};

const update = async ({ id, data, user }: UpdateUserType) => {
  const { notFound, exists } = userMessages.update;
  const condition = organisationCondition(user);

  const current = await userRepo.findById({
    id,
    condition,
    select: userSelectQuery,
  });

  if (!current) {
    throw new NotFound(notFound);
  }

  if (data.email && data.email !== current.email) {
    const existing = await userRepo.findByEmail({
      email: data.email,
    });

    if (existing) {
      throw new Conflict(exists.email);
    }
  }

  const payload: Record<string, unknown> = {};

  if (data.name !== undefined) payload.name = data.name;
  if (data.email !== undefined) payload.email = data.email;
  if (data.role !== undefined) payload.role = data.role;
  if (data.timezone !== undefined) payload.timezone = data.timezone;
  if (data.isActive !== undefined) payload.isActive = data.isActive;
  if (data.password) payload.passwordHash = await hashPassword(data.password);

  return userRepo.update({
    id,
    condition,
    data: payload,
  });
};

const updateStatus = async ({ id, status, user }: StatusType) => {
  const { notFound } = userMessages.status;
  const condition = organisationCondition(user);

  const current = await userRepo.findById({
    id,
    condition,
  });

  if (!current) {
    throw new NotFound(notFound);
  }

  return userRepo.updateStatus({
    id,
    condition,
    isActive: Boolean(status),
  });
};

const remove = async ({ id, user }: RemoveType) => {
  const { notFound } = userMessages.remove;
  const condition = organisationCondition(user);

  const current = await userRepo.findById({
    id,
    condition,
  });

  if (!current) {
    throw new NotFound(notFound);
  }

  await userRepo.remove({
    id,
    condition,
  });

  return { id };
};

const UserService = {
  create,
  list,
  search,
  detail,
  update,
  updateStatus,
  remove,
};

export default UserService;
