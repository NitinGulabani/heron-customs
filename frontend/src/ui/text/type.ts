import { HTMLAttributes, ReactNode } from "react";

type TextElement =
  | "p"
  | "span"
  | "div"
  | "label"
  | "strong"
  | "em"
  | "small"
  | "blockquote"
  | "pre"
  | "code"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6";

type TextProps = {
  children?: ReactNode;
  html?: string;
  as?: TextElement;
  className?: string;
  truncate?: boolean;
  lineClamp?: number;
} & Omit<HTMLAttributes<HTMLElement>, "children">;

export type { TextProps };
