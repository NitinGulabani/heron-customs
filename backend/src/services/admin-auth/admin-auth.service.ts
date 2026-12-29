import { AuthService } from "@/services/auth";
import { LoginAuthType } from "./type";

const login = async ({ data }: LoginAuthType) => {
  return AuthService.login({ data });
};

const AdminAuthService = {
  login,
};

export default AdminAuthService;
