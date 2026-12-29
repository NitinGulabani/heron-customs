"use client";

import { useTheme } from "../theme";
import { Icon } from "../icon";

import { SectionProps } from "./type";

const Section: React.FC<SectionProps> = ({ children, className, icon, title, rightContent }) => {
  const { section } = useTheme();

  return (
    <div className={`flex w-full flex-col rounded-md ${section.className} ${className ?? ""}`}>
      <div className="flex items-center justify-between gap-2  py-2 px-3">
        <div className="flex min-w-0 items-center gap-2 p-1">
          {icon && <Icon icon={icon} className="text-sm" />}
          <h3 className="truncate text-xs font-medium">{title}</h3>
        </div>

        {rightContent && <div className="flex shrink-0 items-center gap-2">{rightContent}</div>}
      </div>

      <div className="flex w-full flex-col gap-4 p-3">{children}</div>
    </div>
  );
};

export default Section;
