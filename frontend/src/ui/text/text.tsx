import { Tooltip } from "../tooltip";
import { TextProps } from "./type";

import { cn } from "./helper";

const Text = ({
  children,
  html,
  as: Component = "p",
  className,
  truncate = false,
  lineClamp,
  title = "",
  ...props
}: TextProps) => {
  const style =
    lineClamp && lineClamp > 0
      ? {
          display: "-webkit-box",
          WebkitBoxOrient: "vertical" as const,
          WebkitLineClamp: lineClamp,
          overflow: "hidden",
        }
      : undefined;

  const classes = cn(truncate && "truncate", className);

  const content =
    html !== undefined ? (
      <Component
        {...props}
        className={classes}
        style={{
          ...style,
          ...props.style,
        }}
        dangerouslySetInnerHTML={{
          __html: html?.trim() || "-",
        }}
      />
    ) : (
      <Component
        {...props}
        className={classes}
        style={{
          ...style,
          ...props.style,
        }}
      >
        {typeof children === "string"
          ? children?.trim() || "-"
          : (children ?? "-")}
      </Component>
    );

  return title ? <Tooltip content={title}>{content}</Tooltip> : content;
};

export default Text;
