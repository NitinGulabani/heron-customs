import { RoleType } from "@/types/role-permission/role";

type RoleDetailProps = {
  data: RoleType;
};

type RoleDetailModalProps = {
  open: boolean;
  close: () => void;
  data?: RoleType | null;
};

export type { RoleDetailProps, RoleDetailModalProps };
