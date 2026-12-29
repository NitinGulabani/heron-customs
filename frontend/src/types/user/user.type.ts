import { UserRole } from "@/enums/user";

type Phone = {
  code: string;
  number: string;
};

type UserType = {
  id: number;
  organisationId: number;
  name: string;
  email: string;
  role: UserRole | string;
  timezone: string;
  isActive: boolean;
  permissions?: string[];
  createdAt: string | Date;
  updatedAt?: string | Date;
};

export type { Phone, UserType };
