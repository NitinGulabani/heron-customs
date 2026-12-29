import { ReactNode } from "react";
import { IconKey } from "../icon";
import { RedirectLinkProps } from "../link/type";
import { RouteKey } from "../type";
import {
  activeEffectMap,
  alignMap,
  hoverEffectMap,
  iconSizeMap,
  radiusMap,
  sizeMap,
  statusMap,
  variantMap,
} from "./constant";

const BUTTON_TYPES = ["button", "submit"] as const;

type ButtonType = (typeof BUTTON_TYPES)[number];

type ButtonVariant = keyof typeof variantMap;

type ButtonStatus = keyof typeof statusMap;

type ButtonRadius = keyof typeof radiusMap;

type ButtonSize = keyof typeof sizeMap;

type ButtonAlignment = keyof typeof alignMap;

type ButtonHoverEffect = keyof typeof hoverEffectMap;

type IconButtonSize = keyof typeof iconSizeMap;

type ButtonActiveKey = keyof typeof activeEffectMap;
type ButtonLinkProps = Omit<RedirectLinkProps, "href" | "children">;
type ButtonProps = {
  label?: string;
  children?: ReactNode;

  variant?: ButtonVariant;
  status?: ButtonStatus;
  radius?: ButtonRadius;
  size?: ButtonSize;

  align?: ButtonAlignment;
  hoverEffect?: ButtonHoverEffect;

  background?: string;
  color?: string;

  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;

  icon?: IconKey;
  iconPosition?: "left" | "right";

  className?: string;
  iconClassName?: string;

  type?: "button" | "submit" | "reset";

  permission?: string;
  title?: string;

  href?: RouteKey;
  linkProps?: ButtonLinkProps;

  fullWidth?: boolean;
  active?: boolean;
};

type IconButtonProps = {
  type?: "button";
  loading?: boolean;
  disabled?: boolean;
  variant?: ButtonVariant;
  onClick?: (e: any) => void;

  className?: string;
  iconClassName?: string;

  icon?: IconKey;
  title?: string;

  size?: IconButtonSize;

  permission?: string;
};

export { BUTTON_TYPES };

export type {
  ButtonType,
  ButtonVariant,
  ButtonStatus,
  ButtonRadius,
  ButtonSize,
  ButtonAlignment,
  ButtonActiveKey,
  ButtonHoverEffect,
  IconButtonSize,
  ButtonProps,
  IconButtonProps,
};
