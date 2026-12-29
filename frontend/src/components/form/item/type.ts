import { FormAction } from "@/enums/module";
import { createSchema } from "@/schema/item";
import { ItemType } from "@/types/item";

import { Control, FieldValues } from "react-hook-form";
import z from "zod";

type ItemFormType = z.infer<typeof createSchema>;

type ItemFormProps = {
  action?: FormAction;
  close?: () => void;
  data?: ItemType | null;
};

type ItemFormModalProps = {
  open: boolean;
  close: () => void;
  data?: ItemType | null;
  action: FormAction;
  fullscreen?: boolean;
};

type ItemImageItemProps<T extends FieldValues = FieldValues> = {
  name: string;
  index: number;
  control: Control<T>;
};

export type { ItemFormType, ItemFormProps, ItemFormModalProps, ItemImageItemProps };
