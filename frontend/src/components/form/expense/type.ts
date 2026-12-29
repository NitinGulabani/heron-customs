import { FormAction } from "@/enums/module";
import { ExpenseType } from "@/types/expense";
import { createSchema } from "@/schema/expense";

import z from "zod";

type ExpenseFormType = z.infer<typeof createSchema>;

type ExpenseFormProps = {
  action: FormAction;
  close: () => void;
  data?: ExpenseType | null;
};

type ExpenseFormModalProps = {
  open: boolean;
  close: () => void;
  data?: ExpenseType | null;
  action: FormAction;
};

export type { ExpenseFormType, ExpenseFormProps, ExpenseFormModalProps };
