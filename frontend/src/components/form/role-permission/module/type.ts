import { FormAction } from "@/enums/module";
import { ModuleType } from "@/types/role-permission";
import { createSchema } from "@/schema/module";
import z from "zod";
import { FieldValues } from "react-hook-form";

type ModuleFormType = z.infer<typeof createSchema>;

type ModuleFormProps = {
  action: FormAction;
  close: () => void;
  data?: ModuleType | null;
};

type ModuleFormModalProps = {
  open: boolean;
  close: () => void;
  data?: ModuleType | null;
  action: FormAction;
};

type PermissionItemProps<T extends FieldValues = FieldValues> = {
  name: string;
  index: number;
  control: any;
};

export type { ModuleFormType, ModuleFormProps, ModuleFormModalProps, PermissionItemProps };
