import { response } from "@/lib/response";
import { authMessages } from "@/messages/auth";
import { AuthService } from "@/services/auth";
import { LoginContext, RefreshTokenContext } from "./type";
import { RequestContext } from "@/types/system";

const authService = AuthService;

const login = async ({ req, data }: LoginContext) => {
  const { success } = authMessages.login;

  const result = await authService.login({
    data,
    ip: req.ip ?? "",
  });

  return response({
    data: result.user,
    tokens: result.tokens,
    message: success,
  });
};

const me = async ({ user }: RequestContext) => {
  const { success } = authMessages.me;
  const result = await authService.me({
    user,
  });

  return response({
    data: result,
    message: success,
  });
};

const logout = async ({ auth }: RequestContext) => {
  const { success } = authMessages.logout;

  await authService.logout({
    auth,
  });

  return response({
    message: success,
  });
};

const refreshToken = async ({ data }: RefreshTokenContext) => {
  const { success } = authMessages.refreshToken;

  const result = await authService.refreshToken({
    data,
  });

  return response({
    data: result.user,
    tokens: result.tokens,
    message: success,
  });
};

const AuthController = {
  login,
  me,
  logout,
  refreshToken,
};

export default AuthController;
