import { ChangeEvent } from "react";

import {
  ControllerFieldState,
  ControllerRenderProps,
  FieldError,
  FieldValues,
  Path,
  UseFormRegister,
} from "react-hook-form";

import { InputSize, InputVariant } from "./enum";
import { SuggestProps } from "../suggestion";

type InputType<T extends FieldValues = FieldValues> = {
  type?: string;
  icon?: any;
  variant?: InputVariant;
  size?: InputSize;
  register?: UseFormRegister<T>;
  control?: any;
  name?: Path<T>;
  placeholder?: string;
  error?: FieldError;
  className?: string;
  value?: string | null;
  label?: string;
  required?: boolean;
  toggleable?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  min?: number;
  max?: number;
  defaultValue?: any;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  length?: number;
  suggest?: SuggestProps;
  hideError?: boolean;
};

type InputFieldProps<T extends FieldValues> = {
  field?: ControllerRenderProps<T, Path<T>>;
  fieldState?: ControllerFieldState;
};

export type { InputType, InputFieldProps };
