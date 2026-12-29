import { FormAction } from "@/enums/module";
import { BranchType } from "@/types/branch";
import { createSchema } from "@/schema/branch";
import z from "zod";
import { Control, FieldValues } from "react-hook-form";

type BranchFormType = z.infer<typeof createSchema>;

type BranchFormProps = {
  action?: FormAction;
  close?: () => void;
  data?: BranchType | null;
};

type BranchFormModalProps = {
  open: boolean;
  close: () => void;
  data?: BranchType | null;
  action: FormAction;
};

type AccountInputProps<T extends FieldValues = FieldValues> = {
  name: string;
  control: any;
  label?: string;
  required?: boolean;
};

export type { BranchFormType, BranchFormProps, AccountInputProps, BranchFormModalProps };
