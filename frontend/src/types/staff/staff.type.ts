import { UserStatus } from "@/enums/user";

type StaffType = {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: UserStatus;
  avatar?: { id?: number | null; url?: string } | null;
  lastLoginAt: string | null;
  jobRole: {
    id: number;
    name: string;
  } | null;
  role: {
    id: number;
    name: string;
  } | null;
  createdAt: Date;
  updatedAt: Date;
};

export type { StaffType };
