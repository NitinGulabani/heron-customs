import { SessionExpired, Unauthorized } from "@/exceptions";
import { decrypt } from "@/lib/crypto";
import { hashToken } from "@/lib/generator";
import { SessionRepository } from "@/repositories/session";
import { UserRepository, userSelectQuery } from "@/repositories/user";
import { AuthToken, AuthUser } from "@/types/auth";
import { toAuthUser } from "./helper";

const sessionRepo = SessionRepository;
const userRepo = UserRepository;

// Checks an access token, for requests and for live connections
const authenticate = async (token: string): Promise<{ user: AuthUser; auth: AuthToken }> => {
  let decodedToken: AuthToken;

  try {
    decodedToken = decrypt<AuthToken>(token);
  } catch {
    throw new Unauthorized("Invalid access token");
  }

  if (!decodedToken?.id || !decodedToken.tokenCode) {
    throw new Unauthorized("Invalid access token");
  }

  const { id, tokenCode, expiresAt, tokenType } = decodedToken;

  if (tokenType !== "access") {
    throw new Unauthorized("Invalid access token");
  }

  if (new Date() >= new Date(expiresAt)) {
    throw new SessionExpired();
  }

  const session = await sessionRepo.findByTokenHash({
    tokenHash: hashToken(tokenCode),
  });

  if (!session) {
    throw new Unauthorized("Invalid or expired access token");
  }

  if (new Date() >= new Date(session.expiresAt)) {
    throw new Unauthorized("Invalid or expired access token");
  }

  const user = await userRepo.findById({
    id,
    select: userSelectQuery,
  });

  if (!user || !user.isActive) {
    throw new Unauthorized("Invalid or expired access token");
  }

  return { user: toAuthUser(user), auth: decodedToken };
};

export { authenticate };
