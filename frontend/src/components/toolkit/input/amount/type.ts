import { FieldValues, Path } from "react-hook-form";

import type { InputVariant } from "@/ui/input/base/enum";

type Operator = "equal" | "gt" | "gte" | "lt" | "lte";

type AmountValue = {
  operator: Operator;
  price: number | string | null;
};

type AmountProps<T extends FieldValues = FieldValues> = {
  name: Path<T>;
  control: any;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  variant?: InputVariant;
};

type OperatorOption = {
  label: string;
  value: Operator;
};

export type { Operator, AmountValue, AmountProps, OperatorOption };
