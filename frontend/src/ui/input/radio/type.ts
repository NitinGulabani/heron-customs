import { ReactNode } from "react";
import { FieldValues, Path } from "react-hook-form";

type RadioProps<T extends FieldValues> = {
  name?: Path<T>;
  control?: any;

  value?: string | number | boolean | null;
  optionValue: string | number | boolean;
  onChange?: (value: string | number | boolean) => void;

  label?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

export type { RadioProps };
