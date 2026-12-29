import { FormAction } from "@/enums/module";
import { CustomerType } from "@/types/customer";
import { createSchema } from "@/schema/customer";

import z from "zod";

type CustomerFormType = z.infer<typeof createSchema>;

type CustomerFormProps = {
  action?: FormAction;
  close?: () => void;
  data?: CustomerType | null;
};

type CustomerFormModalProps = {
  open: boolean;
  close: () => void;
  data?: CustomerType | null;
  action: FormAction;
};

export type { CustomerFormType, CustomerFormProps, CustomerFormModalProps };
