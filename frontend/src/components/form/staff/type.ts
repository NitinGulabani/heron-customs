import { FormAction } from "@/enums/module";
import { createSchema } from "@/schema/staff";
import { StaffType } from "@/types/staff";
import z from "zod";

type StaffFormType = z.infer<typeof createSchema>;

type StaffFormProps = {
  action: FormAction;
  close: () => void;
  data?: StaffType | null;
};

type StaffFormModalProps = {
  open: boolean;
  close: () => void;
  data?: StaffType | null;
  action: FormAction;
};

export type { StaffFormType, StaffFormProps, StaffFormModalProps };
