import { ReactNode } from "react";

type DescriptionProps = {
  value?: string | null;
  maxLength?: number;
  lineClamp?: number;
  readMore?: boolean;
  readMoreLabel?: string;
  readLessLabel?: string;
  className?: string;
  empty?: ReactNode;
  html?: boolean;
};

export type { DescriptionProps };
