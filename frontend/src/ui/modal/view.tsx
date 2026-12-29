"use client";

import { DetailProps } from "./type";
import { useTheme } from "../theme";
import { Icon } from "../icon";
import { SIZE_MAP } from "./constant";

export const Detail = ({ children, title = "Detail", close, size = "md", className = "" }: DetailProps) => {
  const { modal } = useTheme();

  const sizeClassName = SIZE_MAP[size];

  return (
    <div className={`relative flex flex-col gap-2 rounded mx-auto h-fit ${sizeClassName} ${modal.detailClassName} ${className}`}>
      <div className="flex items-center justify-between rounded-t bg-primary px-4 py-2">
        {title && <h2 className="text-lg font-bold text-black">{title}</h2>}

        {close && <Icon icon="close" className="size-5 text-black" onClick={close} />}
      </div>

      <div className="px-4 p-2">{children}</div>
    </div>
  );
};
