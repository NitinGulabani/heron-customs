import {
  DetailType,
  ListType,
  RemoveType,
  SearchType,
  StatusType,
} from "@/types/api/service";

import { QueryType } from "@/enums/database";
import { BadRequest, Conflict, NotFound, Unauthorized } from "@/exceptions";
import { isForeignKeyError, lockRow, transaction } from "@/providers/database";
import { hashPassword, hashToken } from "@/lib/generator";
import { SessionRepository } from "@/repositories/session";
import { UserRepository, userSelectQuery } from "@/repositories/user";
import userMessages from "@/messages/user";
import { publishLive } from "@/services/live";
import { AuthToken } from "@/types/auth";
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

// Keeps at least one working Admin in every organisation
const preventOwnAccount = (id: number, user?: { id: number } | null) => {
  if (id === user?.id) {
    throw new BadRequest(userMessages.ownAccount);
  }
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

// Whoever knew the old password must not stay signed in
const endOtherSessions = async (userId: number, auth?: AuthToken | null) => {
  const own =
    auth?.id === userId
      ? await SessionRepository.findByTokenHash({ tokenHash: hashToken(auth.tokenCode) })
      : null;
  await SessionRepository.removeOthers(userId, own?.loginId);
};

const update = async ({ id, data, user, auth }: UpdateUserType) => {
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

  if (
    (data.role !== undefined && data.role !== current.role) ||
    data.isActive === false
  ) {
    preventOwnAccount(id, user);
  }

  const payload: Record<string, unknown> = {};

  if (data.name !== undefined) payload.name = data.name;
  if (data.email !== undefined) payload.email = data.email;
  if (data.role !== undefined) payload.role = data.role;
  if (data.timezone !== undefined) payload.timezone = data.timezone;
  if (data.isActive !== undefined) payload.isActive = data.isActive;
  if (data.password) payload.passwordHash = await hashPassword(data.password);

  const saved = await transaction(async () => {
    // Before any read. MySQL would otherwise not show a session that was
    // added while this waited, and it would not be ended.
    await lockRow({ table: "users", id, organisationId: condition.organisationId, mode: "update" });
    const updated = await userRepo.update({ id, condition, data: payload });
    if (payload.passwordHash) await endOtherSessions(id, auth);
    return updated;
  });

  if (payload.passwordHash) await publishLive({ type: "sessions", userId: id });

  return saved;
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

  if (!status) {
    preventOwnAccount(id, user);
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

  preventOwnAccount(id, user);

  try {
    await userRepo.remove({
      id,
      condition,
    });
  } catch (error) {
    if (isForeignKeyError(error)) {
      throw new Conflict(userMessages.remove.hasHistory);
    }

    throw error;
  }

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
