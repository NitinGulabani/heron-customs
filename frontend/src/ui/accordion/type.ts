import { ReactNode } from "react";
import { AccordionBehavior, AccordionIconPosition } from "./enum";
import { IconKey } from "../icon";

type AccordionItem = {
  id: string | number;

  title: React.ReactNode;

  content: React.ReactNode;

  icon?: string;

  disabled?: boolean;

  badge?: React.ReactNode;
};

type AccordionProps = {
  children: ReactNode;

  defaultOpen?: string | number | (string | number)[];

  behavior?: AccordionBehavior;

  iconPosition?: AccordionIconPosition;

  showArrow?: boolean;

  animationDuration?: number;

  className?: string;

  itemClassName?: string;

  headerClassName?: string;

  titleClassName?: string;

  contentClassName?: string;

  iconClassName?: string;

  arrowClassName?: string;

  onChange?: (ids: (string | number)[]) => void;
};
type BehaviorContext = {
  id: string | number;

  ids: (string | number)[];

  opened: (string | number)[];
};

type AccordionItemProps = {
  id: string | number;
  active?: boolean;
  title: ReactNode;

  children: ReactNode;

  icon?: IconKey;

  badge?: ReactNode;

  disabled?: boolean;

  open?: boolean;

  onToggle?: () => void;

  itemClasses?: string;

  headerClasses?: string;

  titleClasses?: string;

  contentClasses?: string;

  arrowClasses?: string;

  activeItemClasses?: string;

  activeHeaderClasses?: string;

  activeTitleClasses?: string;

  activeContentClasses?: string;

  activeArrowClasses?: string;
};

export type { AccordionItem, AccordionProps, AccordionItemProps, BehaviorContext };
