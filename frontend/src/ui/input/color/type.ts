import { FieldValues, Path } from "react-hook-form";

type ColorPickerProps<T extends FieldValues> = {
  name?: Path<T>;
  control?: any;

  value?: string;
  onChange?: (value: string) => void;

  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: { type?: string; message?: string } | string;
};

export type { ColorPickerProps };
