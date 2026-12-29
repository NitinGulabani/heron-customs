import { LinkProps } from "next/link";

type RedirectLinkProps = Omit<LinkProps, "href"> & {
  href: string;
  params?: Record<string, any>;
  children: React.ReactNode;
  className?: string;
  activeClassName?: string;
  underline?: boolean;
  searchParams?: Record<string, any>;
};

export type { RedirectLinkProps };
