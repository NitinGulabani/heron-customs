import { IconKey } from "../icon";
import { BADGE_VARIANTS } from "./constant";

type BadgeVariant = (typeof BADGE_VARIANTS)[number];

type BadgeProps = {
  label: string;
  icon?: IconKey;
  variant?: BadgeVariant;
  className?: string;
};

export type { BadgeProps, BadgeVariant };
