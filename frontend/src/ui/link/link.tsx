"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { resolveRoute } from "@/config/routes";
import { RedirectLinkProps } from "./type";

const RedirectLink = ({ href, params, className, activeClassName, searchParams, underline = false, children, ...props }: RedirectLinkProps) => {
  const pathname = usePathname();
  const routeParams = useParams();

  const role = typeof routeParams?.role === "string" ? routeParams.role : undefined;

  const path = resolveRoute(href, {
    role,
    ...params,
  });

  const query = new URLSearchParams();

  Object.entries(searchParams ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      query.set(key, String(value));
    }
  });

  const url = query.toString() ? `${path}?${query.toString()}` : path;

  const isActive = pathname === path || pathname?.startsWith(`${path}/`);

  return (
    <Link
      {...props}
      href={url}
      aria-current={isActive ? "page" : undefined}
      className={[underline && "group relative", className, isActive && activeClassName].filter(Boolean).join(" ")}
    >
      {children}

      {underline && (
        <span
          className={[
            "absolute -bottom-1 left-0 h-0.5 w-full origin-left bg-current transition-transform duration-200",
            isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
          ].join(" ")}
        />
      )}
    </Link>
  );
};

export default RedirectLink;
