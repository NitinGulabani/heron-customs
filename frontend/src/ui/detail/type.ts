import { ReactNode } from "react";
import { IconKey } from "../icon";

type DetailProps = {
  icon?: IconKey;
  label?: string;
  value?: ReactNode;
  background?: boolean;
  className?: string;
  iconClassName?: string;
  labelClassName?: string;
  valueClassName?: string;
};

export type { DetailProps };
