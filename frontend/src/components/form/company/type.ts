import { FormAction } from "@/enums/module";
import { createSchema } from "@/schema/company";
import { CompanyType } from "@/types/company";
import { FieldValues, Control } from "react-hook-form";
import z from "zod";

type CompanyFormType = z.infer<typeof createSchema>;

type CompanyFormProps = {
  action?: FormAction;
  close?: () => void;
  data?: CompanyType | null;
};

type CompanyFormModalProps = {
  open: boolean;
  close: () => void;
  data?: CompanyType | null;
  action: FormAction;
};

type CompanyTaxItemProps<T extends FieldValues = FieldValues> = {
  name: string;
  index: number;
  control: Control<T>;
};

export type { CompanyFormType, CompanyFormProps, CompanyFormModalProps, CompanyTaxItemProps };
