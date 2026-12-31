import { QueryType } from "@/enums/database";
import { create, find, remove, update } from "@/providers/database";

import {
  CreateParams,
  FindParams,
  RemoveParams,
  UpdateParams,
} from "@/types/api/repository";

import { Session } from "@/models";
import { PageResult } from "@/types/user";
import { FindSessionByTokenHashParams } from "./type";

type SessionRecord = {
  tokenHash: string;
  loginId: string;
  userId: number;
  expiresAt: Date | string;
  createdAt: Date | string;
};

const createSession = async ({ data, ...options }: CreateParams) => {
  return create({
    model: Session,
    data,
    ...options,
  }) as Promise<SessionRecord>;
};

const findSessions = async ({ condition = {}, ...options }: FindParams) => {
  return find({
    model: Session,
    condition,
    ...options,
    type: QueryType.MULTIPLE,
  }) as Promise<PageResult<SessionRecord>>;
};

const findSessionByTokenHash = async ({
  tokenHash,
  condition = {},
  ...options
}: FindSessionByTokenHashParams) => {
  return find({
    model: Session,
    condition: {
      tokenHash,
      ...condition,
    },
    ...options,
  }) as Promise<SessionRecord | null>;
};

const updateSession = async ({
  data,
  condition = {},
  ...options
}: UpdateParams) => {
  return update({
    model: Session,
    condition,
    data,
    ...options,
  }) as Promise<SessionRecord>;
};

const removeSession = async ({ condition = {}, ...options }: RemoveParams) => {
  return remove({
    model: Session,
    condition,
    force: true,
    cascade: false,
    prevent: false,
    ...options,
  });
};

// Ends a sign-in: removes its access and refresh tokens together
const removeSessionsByLogin = async ({
  loginId,
  userId,
}: {
  loginId: string;
  userId: number;
}) => {
  return remove({
    model: Session,
    condition: { loginId, userId },
    type: QueryType.MULTIPLE,
    prevent: false,
  });
};

// Ends every sign-in of a user, except the one to keep
const removeOtherSessions = async (userId: number, keptLoginId?: string) => {
  const others = await Session.findMany({
    where: { userId, loginId: { not: keptLoginId } },
    select: { tokenHash: true },
  });
  if (!others.length) return;

  await Session.deleteMany({
    where: { tokenHash: { in: others.map(({ tokenHash }) => tokenHash) } },
  });
};

const SessionRepository = {
  create: createSession,
  find: findSessions,
  findByTokenHash: findSessionByTokenHash,
  update: updateSession,
  remove: removeSession,
  removeByLogin: removeSessionsByLogin,
  removeOthers: removeOtherSessions,
};

export default SessionRepository;
export type { SessionRecord };
