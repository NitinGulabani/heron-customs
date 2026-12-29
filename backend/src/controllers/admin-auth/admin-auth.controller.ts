import { response } from "@/lib/response";
import { adminAuthMessages } from "@/messages/admin-auth";
import { AdminAuthService } from "@/services/admin-auth";
import { LoginContext } from "./type";

const adminAuthService = AdminAuthService;

const login = async ({ data }: LoginContext) => {
  const { success } = adminAuthMessages.login;

  const result = await adminAuthService.login({
    data,
  });

  return response({
    data: result.user,
    tokens: result.tokens,
    message: success,
  });
};

const AdminAuthController = {
  login,
};

export default AdminAuthController;
