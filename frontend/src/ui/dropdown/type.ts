import type { ReactNode } from "react";

import type { IconKey } from "../icon";
import type { RedirectLinkProps } from "../link/type";

type DropdownItem = {
  label: string;
  icon?: IconKey;
  link?: Omit<RedirectLinkProps, "children">;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
  onClick?: () => void;
};

type DropdownProps = {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  items: DropdownItem[];
  width?: string;
  placement?: "bottom-start" | "bottom-end";
  className?: string;
};

export type { DropdownItem, DropdownProps };
