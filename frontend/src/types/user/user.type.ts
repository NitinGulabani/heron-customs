import { UserStatus } from "@/enums/user";

type Phone = {
  code: string;
  number: string;
};

type UserType = {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: UserStatus;
  avatar?: { id?: number | null; url?: string } | null;
  lastLoginAt: string | null;
  role: {
    id: number;
    name: string;
  } | null;
  subscription: {
    id: number;
    name: string;
    plan?: {
      id: number;
      name: string;
    } | null;
  } | null;
  createdAt: Date;
  updatedAt: Date;
};
export type { Phone, UserType };
