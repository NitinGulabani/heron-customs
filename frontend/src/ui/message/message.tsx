"use client";

import { useTheme } from "../theme";
import { variantMap } from "./constant";
import { MessageProps } from "./type";

const Message: React.FC<MessageProps> = ({
  text,
  status = "info",
  style,
  className = "",
}) => {
  const { message } = useTheme();

  if (!text) return null;

  return (
    <div
      className={`
        w-full
        h-10
        px-4
        flex items-center justify-center
        rounded-md
        ${message.className}
        ${variantMap[status ?? "info"]}
        ${className}
      `}
      style={style}
    >
      {text}
    </div>
  );
};

export default Message;
