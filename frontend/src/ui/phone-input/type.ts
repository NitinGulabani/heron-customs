import { Control, FieldValues, Path } from "react-hook-form";

type PhoneValue = {
  code: string;
  number: string;
};

type PhoneCountry = {
  name: string;
  iso: string;
  code: string;
  flag: string;
};

type PhoneInputProps<T extends FieldValues = FieldValues> = {
  name: Path<T>;
  control: any;
  placeholder?: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

export type { PhoneValue, PhoneCountry, PhoneInputProps };
