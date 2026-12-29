import { InputVariant } from "../base/enum";
import { SelectSize } from "./enum";

const defaultSelectProps = {
  searchable: false,
  clearable: false,
  addable: false,
  autoSelect: false,
  loading: false,
  disabled: false,
  placeholder: "Select an option",
  size: SelectSize.MEDIUM,
  variant: InputVariant.FIELDSET,
} as const;

export { defaultSelectProps };
