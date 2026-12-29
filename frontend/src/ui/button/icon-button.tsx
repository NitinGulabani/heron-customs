import { IconButtonProps } from "./type";

import { Icon } from "../icon";
import { Loader, LoaderVariant } from "../loader";
import { Tooltip } from "../tooltip";

import { iconSizeMap, variantMap } from "./constant";

import { useTheme } from "../theme";

const loaderSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
} as const;

const IconButton: React.FC<IconButtonProps> = ({
  onClick,
  disabled = false,
  loading = false,
  icon,
  className = "",
  type = "button",
  iconClassName = "",
  title = "",
  size,
  variant,
  permission,
}) => {
  const { iconButton } = useTheme();

  const resolvedSize = size ?? iconButton.size;
  const resolvedVariant = variant ?? iconButton.variant;

  const resolvedClassName = iconButton.className;
  const resolvedIconClassName = iconClassName || iconButton.iconClassName;

  const isDisabled = disabled || loading;
  const currentSize = iconSizeMap[resolvedSize];

  const classes = [
    "icon-button",
    currentSize.button,
    variantMap[resolvedVariant],
    resolvedClassName,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tooltip content={title}>
      <button
        type={type}
        className={classes}
        disabled={isDisabled}
        onClick={onClick}
      >
        {loading ? (
          <Loader
            variant={LoaderVariant.ICON}
            size={loaderSize[resolvedSize]}
            className={resolvedIconClassName}
          />
        ) : (
          icon && (
            <Icon
              icon={icon}
              className={`${currentSize.icon} ${resolvedIconClassName}`}
            />
          )
        )}
      </button>
    </Tooltip>
  );
};

export default IconButton;
