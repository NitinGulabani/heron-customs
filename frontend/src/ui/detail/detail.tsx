"use client";

import { Icon } from "../icon";
import { useTheme } from "../theme";
import { DetailProps } from "./type";

const Detail: React.FC<DetailProps> = ({
  icon,
  label,
  value,
  background,
  className = "",
  iconClassName = "",
  labelClassName = "",
  valueClassName = "",
}) => {
  const { detail, colors } = useTheme();

  return (
    <div
      className={`
				flex items-start w-fit gap-3
				${background ? `p-3 rounded-md ${colors.muted}` : ""}
				${className}
			`}
    >
      {icon && <Icon icon={icon} className={`size-5 ${detail.iconClassName} ${iconClassName}`} />}

      <div className="flex flex-col gap-1 w-full">
        {label && <span className={`text-[10px] uppercase font-semibold ${detail.labelClassName} ${labelClassName}`}>{label}</span>}

        <span className={`text-sm font-normal ${detail.valueClassName} ${valueClassName}`}>
          {value === null || value === undefined || value === "" ? "N/A" : value}
        </span>
      </div>
    </div>
  );
};

export default Detail;
