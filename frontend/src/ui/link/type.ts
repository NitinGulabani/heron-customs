import { LinkProps } from "react-router-dom";

type RedirectLinkProps = Omit<LinkProps, "to"> & {
  href: string;
  params?: Record<string, string | number | boolean | null | undefined>;
  children: React.ReactNode;
  className?: string;
  activeClassName?: string;
  underline?: boolean;
  searchParams?: Record<string, string | number | boolean | null | undefined>;
};

export type { RedirectLinkProps };
