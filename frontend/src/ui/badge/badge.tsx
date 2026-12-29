"use client";

import { Icon } from "../icon";
import { BadgeProps } from "./type";
import { useTheme } from "../theme";

const Badge = ({
  label,
  icon,
  variant = "default",
  className = "",
}: BadgeProps) => {
  const { badge } = useTheme();

  return (
    <span className={`badge badge-${variant} ${badge.className} ${className}`}>
      {icon && <Icon icon={icon} className="badge-icon" />}
      <span className="badge-label">{label}</span>
    </span>
  );
};

export default Badge;
