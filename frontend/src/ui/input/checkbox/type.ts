import { ReactNode } from "react";
import { FieldValues, Path } from "react-hook-form";

type CheckboxProps<T extends FieldValues> = {
  name?: Path<T>;
  control?: any;

  value?: boolean;
  onChange?: (value: boolean) => void;

  label?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

export type { CheckboxProps };
