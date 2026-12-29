import { Icon as IconifyIcon } from "@iconify/react";

import icons from "./icons";
import { IconProps } from "./type";
import { Tooltip } from "../tooltip";

const Icon = ({ icon, size = 20, title, ...props }: IconProps) => {
  const iconElement = (
    <IconifyIcon icon={icons[icon]} width={size} height={size} {...props} />
  );

  if (!title) {
    return iconElement;
  }

  return <Tooltip content={title}>{iconElement}</Tooltip>;
};

export default Icon;
