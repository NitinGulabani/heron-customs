import type { Control, FieldError, FieldValues, Path } from "react-hook-form";
import type { RefObject } from "react";

import type { InputVariant } from "../base/enum";

type CalendarMode = "date" | "month" | "year" | "time";

type CalendarClassNames = {
  root?: string;
  label?: string;
  trigger?: string;
  icon?: string;
  menu?: string;
  helper?: string;
  header?: string;
  day?: string;
};

type BaseCalendarProps = {
  mode?: CalendarMode;
  label?: string;
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  showIcon?: boolean;
  minDate?: Date;
  maxDate?: Date;
  variant?: InputVariant;
  className?: string;
  classNames?: CalendarClassNames;
  dateFormat?: string;
};

type CalendarBaseProps = BaseCalendarProps & {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  onBlur?: () => void;
  error?: FieldError;
  id?: string;
};

type FormCalendarProps<TFieldValues extends FieldValues = FieldValues> = BaseCalendarProps & {
  name: Path<TFieldValues>;
  control: any;
  value?: never;
  defaultValue?: never;
  onChange?: never;
  onBlur?: never;
  error?: never;
};

type StandaloneCalendarProps = CalendarBaseProps;

type CalendarProps<TFieldValues extends FieldValues = FieldValues> = FormCalendarProps<TFieldValues> | StandaloneCalendarProps;

type UseCalendarProps = {
  mode?: CalendarMode;
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  onBlur?: () => void;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
  readOnly?: boolean;
};

type UseClickOutsideProps<T extends HTMLElement = HTMLElement> = {
  ref?: RefObject<T | null>;
  /** Extra elements treated as inside (e.g. a portaled calendar panel). */
  refs?: Array<RefObject<T | null> | null | undefined>;
  enabled?: boolean;
  onOutsideClick: (event: MouseEvent | TouchEvent) => void;
};

export type {
  CalendarMode,
  CalendarClassNames,
  BaseCalendarProps,
  CalendarBaseProps,
  FormCalendarProps,
  StandaloneCalendarProps,
  CalendarProps,
  UseCalendarProps,
  UseClickOutsideProps,
};
