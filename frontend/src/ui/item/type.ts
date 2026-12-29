import { ReactNode } from "react";
import { IconKey } from "../icon";

type InfoItemProps = {
  icon?: IconKey;

  title: ReactNode;

  value?: ReactNode;

  children?: ReactNode;

  align?: "left" | "center";

  className?: string;
  iconClassName?: string;
  titleClassName?: string;
  valueClassName?: string;
  fullWidth?: boolean;
};

export type { InfoItemProps };
