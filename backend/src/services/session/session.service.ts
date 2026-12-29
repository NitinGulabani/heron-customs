import { ListType } from "@/types/api/service";
import { QueryType } from "@/enums/database";
import { NotFound, Unauthorized } from "@/exceptions";
import { SessionRepository } from "@/repositories/session";
import sessionMessages from "@/messages/session";
import { AuthUser } from "@/types/auth";

const sessionRepo = SessionRepository;

const list = async ({ query = {}, user }: ListType) => {
  if (!user) {
    throw new Unauthorized("Unauthorized user access");
  }

  return sessionRepo.find({
    condition: {
      userId: user.id,
    },
    query: {
      ...query,
      sortKey: "createdAt",
    },
    type: QueryType.MULTIPLE,
    select: {
      tokenHash: true,
      userId: true,
      expiresAt: true,
      createdAt: true,
    },
  });
};

const remove = async ({
  tokenHash,
  user,
}: {
  tokenHash: string;
  user?: AuthUser | null;
}) => {
  if (!user) {
    throw new Unauthorized("Unauthorized user access");
  }

  const session = await sessionRepo.findByTokenHash({
    tokenHash,
    condition: {
      userId: user.id,
    },
  });

  if (!session) {
    throw new NotFound(sessionMessages.remove.notFound);
  }

  await sessionRepo.remove({
    condition: {
      tokenHash,
      userId: user.id,
    },
  });

  return { tokenHash };
};

const SessionService = {
  list,
  remove,
};

export default SessionService;
