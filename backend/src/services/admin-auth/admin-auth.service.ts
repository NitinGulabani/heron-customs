import { AuthService } from "@/services/auth";
import { LoginAuthType } from "./type";

const login = async ({ data, ip }: LoginAuthType) => {
  return AuthService.login({ data, ip });
};

const AdminAuthService = {
  login,
};

export default AdminAuthService;
