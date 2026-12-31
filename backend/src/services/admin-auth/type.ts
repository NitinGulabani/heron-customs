import { LoginDto } from "@/schemas/user-management/admin-auth";

type LoginAuthType = {
  data: LoginDto;
  ip: string;
};

export type { LoginAuthType };
