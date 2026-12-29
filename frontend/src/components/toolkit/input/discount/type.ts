import { FieldValues, Path } from "react-hook-form";

import type { InputVariant } from "@/ui/input/base/enum";

type DiscountValue = {
  type: string | null;
  amount: number | string | null;
};

type DiscountProps<T extends FieldValues = FieldValues> = {
  name: Path<T>;
  control: any;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  variant?: InputVariant;
};

type DiscountTypeOption = {
  label: string;
  menuLabel: string;
  value: NonNullable<DiscountValue["type"]>;
};

export type { DiscountValue, DiscountProps, DiscountTypeOption };
