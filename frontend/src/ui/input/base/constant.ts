import { InputSize } from "./enum";

const sizeClass = {
  [InputSize.SMALL]: "h-9",
  [InputSize.MEDIUM]: "h-10",
  [InputSize.LARGE]: "h-12",
};

const labelClass = {
  [InputSize.SMALL]: "text-xs",
  [InputSize.MEDIUM]: "text-sm",
  [InputSize.LARGE]: "text-base",
};
export { sizeClass, labelClass };
