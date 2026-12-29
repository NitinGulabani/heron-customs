"use client";

import { Icon } from "@/ui/icon";

import { InfoItemProps } from "./type";

const InfoItem = ({
  icon,
  title,
  value,
  children,
  align = "center",
  fullWidth = false,
  className = "",
  iconClassName = "",
  titleClassName = "",
  valueClassName = "",
}: InfoItemProps) => {
  return (
    <div
      className={`
        info-item
        ${fullWidth ? "w-full" : "w-fit"} 
        ${align === "left" ? "items-start text-left" : "items-center text-center"}
        ${className}
      `}
    >
      {icon && (
        <div className={`info-item-icon ${iconClassName}`}>
          <Icon icon={icon} className="size-7" />
        </div>
      )}

      <div className="info-item-content">
        <h3 className={`info-item-title ${titleClassName}`}>{title}</h3>

        {(value || children) && <div className={`info-item-value ${valueClassName}`}>{value ?? children}</div>}
      </div>
    </div>
  );
};

export default InfoItem;
