import { ButtonActiveKey, ButtonProps } from "./type";
import { Tooltip } from "../tooltip";
import { Icon } from "../icon";
import { Loader, LoaderVariant } from "../loader";
import RedirectLink from "../link";
import { useTheme } from "../theme";
import { alignMap, hoverEffectMap, radiusMap, sizeMap, statusMap, variantMap, activeEffectMap } from "./constant";

const Button: React.FC<ButtonProps> = ({
  label = "Untitled",
  children,

  color,
  background,

  onClick,
  disabled = false,
  loading = false,

  icon,
  iconPosition,

  className = "",
  iconClassName,

  type,

  title = "",

  variant,
  status,
  radius,
  size,

  align,
  hoverEffect,
  fullWidth,

  href,
  linkProps,
  active = false,
}) => {
  const { button } = useTheme();

  const resolvedVariant = variant ?? button?.variant;
  const resolvedStatus = status ?? button?.status;
  const resolvedRadius = radius ?? button.radius;
  const resolvedSize = size ?? button.size;
  const resolvedAlign = align ?? button.align;
  const resolvedHoverEffect = hoverEffect ?? button.hoverEffect;
  const resolvedFullWidth = fullWidth ?? button.fullWidth;
  const resolvedType = type ?? button.type;
  const resolvedIconPosition = iconPosition ?? button.iconPosition;
  const resolvedIconClassName = iconClassName ?? button.iconClassName;
  const activeClasses = active && activeEffectMap[resolvedHoverEffect as ButtonActiveKey];
  const isDisabled = disabled || loading;

  const resolvedClasses = resolvedStatus === "default" ? variantMap[resolvedVariant] : statusMap[resolvedStatus];

  const classes = [
    "group relative inline-flex items-center cursor-pointer",
    resolvedFullWidth && "w-full",
    alignMap[resolvedAlign],
    sizeMap[resolvedSize],
    radiusMap[resolvedRadius],
    hoverEffectMap[resolvedHoverEffect],
    activeClasses,
    resolvedClasses,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const iconElement = loading ? (
    <Loader variant={LoaderVariant.ICON} className={resolvedIconClassName} />
  ) : (
    icon && <Icon icon={icon} className={["text-base", resolvedIconClassName].filter(Boolean).join(" ")} />
  );

  const content = (
    <>
      {resolvedIconPosition === "left" && iconElement}

      {children ?? <span>{loading ? "Loading..." : label}</span>}

      {resolvedIconPosition === "right" && iconElement}
    </>
  );

  return (
    <Tooltip content={title}>
      {href ? (
        <RedirectLink {...linkProps} href={href} className={[classes, linkProps?.className].filter(Boolean).join(" ")}>
          {content}
        </RedirectLink>
      ) : (
        <button type={resolvedType} disabled={isDisabled} onClick={onClick} className={classes} style={{ color, background }}>
          {content}
        </button>
      )}
    </Tooltip>
  );
};

export default Button;
