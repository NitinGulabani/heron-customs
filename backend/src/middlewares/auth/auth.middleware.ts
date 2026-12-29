import { SessionExpired, Unauthorized } from "@/exceptions";
import { decrypt } from "@/lib/crypto";
import { hashToken } from "@/lib/generator";
import { SessionRepository } from "@/repositories/session";
import { UserRepository, userSelectQuery } from "@/repositories/user";
import { toAuthUser } from "@/services/auth/helper";
import { AuthToken } from "@/types/auth";
import { RequestContext } from "@/types/system";

const sessionRepo = SessionRepository;
const userRepo = UserRepository;

const auth = async (context: RequestContext) => {
  const { req } = context;

  const bearerToken = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.replace("Bearer ", "")
    : null;

  if (!bearerToken) {
    throw new Unauthorized("Unauthorized user access");
  }

  let decodedToken: AuthToken;

  try {
    decodedToken = decrypt<AuthToken>(bearerToken);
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

  context.user = toAuthUser(user);
  context.auth = decodedToken;
  context.token = bearerToken;
};

export default auth;
