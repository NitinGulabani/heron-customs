import { FieldError, FieldValues, Path } from "react-hook-form";
import { ReactNode, RefObject } from "react";

import { IconButtonProps } from "../../button/type";
import { InputVariant } from "../base/enum";

/* -------------------------------------------------------------------------- */
/*                                   Option                                   */
/* -------------------------------------------------------------------------- */

type SelectOption<T = string | number> = {
  label: string;
  value: T;

  disabled?: boolean;

  icon?: string;

  description?: string;
};

/* -------------------------------------------------------------------------- */
/*                              Common Select Props                           */
/* -------------------------------------------------------------------------- */

type BaseSelectProps<T = string | number> = {
  /* Data */
  options: SelectOption<T>[];

  /* Display */
  label?: string;

  placeholder?: string;

  helperText?: string;

  required?: boolean;

  disabled?: boolean;

  loading?: boolean;

  searchable?: boolean;

  clearable?: boolean;

  addable?: boolean;

  addIconProps?: IconButtonProps;

  autoSelect?: boolean;

  multiple?: boolean;

  /* Render */

  renderOption?: (option: SelectOption<T>) => ReactNode;

  renderValue?: (option?: SelectOption<T>) => ReactNode;

  /* Styling */

  variant?: InputVariant;

  className?: string;

  classNames?: {
    root?: string;
    label?: string;
    trigger?: string;
    arrow?: string;
    menu?: string;
    search?: string;
    option?: string;
    helper?: string;
  };
};

type SelectBaseProps<T = string | number> = BaseSelectProps<T> & {
  value?: T | T[] | null;
  onChange?: (value: T | T[] | null | any) => void;
  error?: FieldError;
  /** RHF field path — used for editable copy/paste focus resolution. */
  name?: string;
};

/* -------------------------------------------------------------------------- */
/*                              Standalone Props                              */
/* -------------------------------------------------------------------------- */

type StandaloneSelectProps<T = string | number> = SelectBaseProps<T>;
/* -------------------------------------------------------------------------- */
/*                               React Hook Form                              */
/* -------------------------------------------------------------------------- */

type FormSelectProps<
  TFieldValues extends FieldValues = FieldValues,
  TValue = string | number,
> = BaseSelectProps<TValue> & {
  name: Path<TFieldValues>;

  control: any;

  error?: never;

  value?: never;

  onChange?: (value: TValue | TValue[] | null) => void;
};

type UseSelectProps<T = string | number> = {
  value?: T | T[] | null;

  options: SelectOption<T>[];

  searchable?: boolean;

  autoSelect?: boolean;

  multiple?: boolean;

  onChange?: (value: T | T[] | null) => void;
};

type UseClickOutsideProps<T extends HTMLElement = HTMLElement> = {
  ref: RefObject<T | null>;

  enabled?: boolean;

  onOutsideClick: (event: MouseEvent | TouchEvent) => void;
};

/* -------------------------------------------------------------------------- */
/*                                  Combined                                  */
/* -------------------------------------------------------------------------- */

type SelectProps<
  TFieldValues extends FieldValues = FieldValues,
  TValue = string | number,
> = StandaloneSelectProps<TValue> | FormSelectProps<TFieldValues, TValue>;

type Option = {
  label?: string;
  value?: any;
  data?: any;
};
export type {
  SelectOption,
  SelectProps,
  StandaloneSelectProps,
  FormSelectProps,
  BaseSelectProps,
  UseSelectProps,
  UseClickOutsideProps,
  SelectBaseProps,
  Option,
};
