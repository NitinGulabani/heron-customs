import { FieldValues, Path } from "react-hook-form";

type SwitchProps<T extends FieldValues> = {
  name?: Path<T>;
  control?: any;

  value?: boolean;
  onChange?: (value: boolean) => void;

  label?: string;
  required?: boolean;
  disabled?: boolean;
};

export type { SwitchProps };
