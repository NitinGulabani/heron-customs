import { FormAction } from "@/enums/module";
import { RoleType } from "@/types/role-permission";
import { createSchema } from "@/schema/role";
import z from "zod";

type RoleFormType = z.infer<typeof createSchema>;

type RoleFormProps = {
  action: FormAction;
  close: () => void;
  data?: RoleType | null;
};

type RoleFormModalProps = {
  open: boolean;
  close: () => void;
  data?: RoleType | null;
  action: FormAction;
};

export type { RoleFormType, RoleFormProps, RoleFormModalProps };
