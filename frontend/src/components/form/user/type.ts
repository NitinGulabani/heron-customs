import { FormAction } from "@/enums/module";
import { createSchema } from "@/schema/user";
import { UserType } from "@/types/user";
import z from "zod";

type UserFormType = z.infer<typeof createSchema>;

type UserFormProps = {
  action: FormAction;
  close: () => void;
  data?: UserType | null;
};

type UserFormModalProps = {
  open: boolean;
  close: () => void;
  data?: UserType | null;
  action: FormAction;
};

export type { UserFormType, UserFormProps, UserFormModalProps };
