import type { Control, FieldError, FieldValues, Path } from "react-hook-form";

import type { InputVariant } from "@/ui/input/base/enum";

type TextEditorType<T extends FieldValues> = {
  name: Path<T>;
  control: any;
  placeholder?: string;
  label?: string;
  required?: boolean;
  classes?: string;
  error?: FieldError;
  disabled?: boolean;
  readonly?: boolean;
  length?: number;
  toolbar?: boolean;
  variant?: InputVariant;
};

export type { TextEditorType };
