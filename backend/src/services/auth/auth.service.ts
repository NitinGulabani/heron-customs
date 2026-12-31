import { authMessages } from "@/messages/auth";
import { UserRepository } from "@/repositories/user";
import { SessionRepository } from "@/repositories/session";
import { OrganisationRepository } from "@/repositories/organisation";
import { NotFound, RateLimit, Unauthorized } from "@/exceptions";
import { generateToken, hashToken, comparePassword } from "@/lib/generator";
import { decrypt, encrypt } from "@/lib/crypto";
import { lockRow, transaction } from "@/providers/database";
import { AUTH_TOKEN_EXPIRES, REFRESH_TOKEN_EXPIRES } from "@/config/env";
import { AuthToken } from "@/types/auth";
import { setDuration } from "@/lib/datetime";
import { userSelectQuery } from "@/repositories/user";
import { toAuthUser } from "./helper";
import LoginLimit from "./login-limit";
import { LoginAuthType, LogoutType, MeType, RefreshAuthType } from "./type";

const userRepo = UserRepository;
const sessionRepo = SessionRepository;

const issueTokens = async (
  user: ReturnType<typeof toAuthUser>,
  loginId = hashToken(generateToken()),
) => {
  const today = new Date();
  const accessTokenCode = generateToken();
  const refreshTokenCode = generateToken();
  const accessExpiresAt = setDuration(AUTH_TOKEN_EXPIRES, today);
  const refreshExpiresAt = setDuration(REFRESH_TOKEN_EXPIRES, today);

  await sessionRepo.create({
    data: {
      tokenHash: hashToken(accessTokenCode),
      loginId,
      userId: user.id,
      expiresAt: accessExpiresAt,
    },
  });

  await sessionRepo.create({
    data: {
      tokenHash: hashToken(refreshTokenCode),
      loginId,
      userId: user.id,
      expiresAt: refreshExpiresAt,
    },
  });

  const accessTokenPayload: AuthToken = {
    id: user.id,
    user,
    issuedAt: today,
    expiresAt: accessExpiresAt,
    tokenCode: accessTokenCode,
    tokenType: "access",
  };

  const refreshTokenPayload: AuthToken = {
    id: user.id,
    user,
    issuedAt: today,
    expiresAt: refreshExpiresAt,
    tokenCode: refreshTokenCode,
    tokenType: "refresh",
  };

  return {
    user,
    tokens: {
      accessToken: encrypt(accessTokenPayload),
      refreshToken: encrypt(refreshTokenPayload),
    },
  };
};

// A password change updates the user and ends the sessions in one transaction.
// Holding the user stops a new session from slipping in between.
const holdUser = async <T>(user: { id: number; organisationId: number }, step: () => Promise<T>) => {
  return transaction(async () => {
    const { id, organisationId } = user;
    await lockRow({ table: "users", id, organisationId, mode: "share" });
    return step();
  });
};

const refuseBlocked = async (attempt: { email: string; ip: string }) => {
  const seconds = await LoginLimit.secondsBlocked(attempt);
  if (seconds) throw new RateLimit(authMessages.login.tooMany(Math.ceil(seconds / 60)));
};

const login = async ({ data, ip }: LoginAuthType) => {
  const { invalid, disabled } = authMessages.login;
  const { email, password } = data;
  const attempt = { email, ip };

  await refuseBlocked(attempt);

  const user = await userRepo.findByEmail({
    email,
    select: {
      ...userSelectQuery,
      passwordHash: true,
    },
  });

  // Unknown emails count too, or the limit would show which ones exist
  if (!user?.passwordHash || !(await comparePassword(password, user.passwordHash))) {
    if (await LoginLimit.countFailure(attempt)) await refuseBlocked(attempt);
    throw new Unauthorized(invalid);
  }

  // Many tries at once all pass the first check. After the block, a right and a
  // wrong password must get the same answer.
  await refuseBlocked(attempt);
  await LoginLimit.clearFailures(attempt);

  if (!user.isActive) {
    throw new Unauthorized(disabled);
  }

  return holdUser(user, async () => {
    const current = await userRepo.findById({ id: user.id, select: { passwordHash: true } });
    if (current?.passwordHash !== user.passwordHash) throw new Unauthorized(invalid);

    return issueTokens(toAuthUser(user));
  });
};

const me = async ({ user }: MeType) => {
  const { userNotFound } = authMessages.me;

  if (!user) {
    throw new Unauthorized(userNotFound);
  }

  const record = await userRepo.findById({
    id: user.id,
    condition: {
      organisationId: user.organisationId,
    },
    select: userSelectQuery,
  });

  if (!record) {
    throw new NotFound(userNotFound);
  }

  return {
    ...toAuthUser(record),
    organisation: await OrganisationRepository.findSettings(record.organisationId),
  };
};

const logout = async ({ auth }: LogoutType) => {
  if (!auth?.tokenCode) {
    throw new Unauthorized(authMessages.logout.unauthorized);
  }

  const session = await sessionRepo.findByTokenHash({
    tokenHash: hashToken(auth.tokenCode),
  });

  if (session) {
    await sessionRepo.removeByLogin({
      loginId: session.loginId,
      userId: session.userId,
    });
  }
};

const refreshToken = async ({ data }: RefreshAuthType) => {
  const { invalid, expired } = authMessages.refreshToken;

  let decoded: AuthToken;

  try {
    decoded = decrypt<AuthToken>(data.refreshToken);
  } catch {
    throw new Unauthorized(invalid);
  }

  if (!decoded?.tokenCode || decoded.tokenType !== "refresh") {
    throw new Unauthorized(invalid);
  }

  const session = await sessionRepo.findByTokenHash({
    tokenHash: hashToken(decoded.tokenCode),
  });

  if (!session) {
    throw new Unauthorized(invalid);
  }

  if (new Date() >= new Date(session.expiresAt)) {
    await sessionRepo.remove({
      condition: {
        tokenHash: session.tokenHash,
      },
    });
    throw new Unauthorized(expired);
  }

  const user = await userRepo.findById({
    id: decoded.id,
    select: userSelectQuery,
  });

  if (!user || !user.isActive) {
    throw new Unauthorized(invalid);
  }

  return holdUser(user, async () => {
    const { tokenHash, loginId } = session;
    if (!(await sessionRepo.findByTokenHash({ tokenHash }))) throw new Unauthorized(invalid);

    await sessionRepo.remove({ condition: { tokenHash } });

    return issueTokens(toAuthUser(user), loginId);
  });
};

const AuthService = {
  login,
  me,
  logout,
  refreshToken,
};

export default AuthService;
