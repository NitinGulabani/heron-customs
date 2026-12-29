import { ReactNode } from "react";

type SidebarPlacement = "left" | "right";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  placement?: SidebarPlacement;
  offcanvas?: boolean;
  title?: string;
  width?: string;
  closeButton?: boolean;
  overlay?: boolean;
  className?: string;
};

export type { SidebarPlacement, SidebarProps };
