import { FieldValues, Path } from "react-hook-form";

import { CostType } from "@/enums/payment";
import type { InputVariant } from "@/ui/input/base/enum";

type CostValue = {
  type: CostType;
  cost: number | string | null;
};

type CostInputProps<T extends FieldValues> = {
  name: Path<T>;
  control: any;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  variant?: InputVariant;
  item?: {
    price?: number | string | null;
    weightedPrice?: number | string | null;
  };
};

export type { CostType, CostValue, CostInputProps };
