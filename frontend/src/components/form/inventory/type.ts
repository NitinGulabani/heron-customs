import { createSchema } from "@/schema/inventory";
import { Option } from "@/ui/input";
import { Control } from "node:child_process";

import z from "zod";

type InventoryFormType = z.infer<typeof createSchema>;

type InventoryFormProps = {
  close: () => void;
};

type InventoryItemProps = {
  name: string;
  index: number;
  control: any;
  options: Option[];
  loading: boolean;
};

type InventoryFormModalProps = {
  open: boolean;
  close: () => void;
};

export type {
  InventoryFormType,
  InventoryFormProps,
  InventoryFormModalProps,
  InventoryItemProps,
};
