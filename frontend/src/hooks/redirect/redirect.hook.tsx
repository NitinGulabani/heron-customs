"use client";

import { useParams, usePathname, useRouter } from "next/navigation";

import { userBase } from "@/config/routes/_base";
import { resolveRoute } from "@/config/routes/resolve";

function useRedirect() {
  const router = useRouter();
  const routeParams = useParams();
  const pathname = usePathname();
  const role = typeof routeParams?.role === "string" ? routeParams.role : undefined;

  const getRoute = (key: string, params: Record<string, any> = {}) => {
    return resolveRoute(key, {
      role,
      ...params,
    });
  };
  const isActive = (routeKey: string | undefined) => {
    const route = resolveRoute(routeKey ?? "", { role });

    if (pathname === route) return true;

    if (route === userBase || route === "/") {
      return false;
    }

    return pathname.startsWith(`${route}/`);
  };
  const redirect = (key: string, params: Record<string, any> = {}, delayMs = 0) => {
    const path = getRoute(key, params);

    if (delayMs > 0) {
      setTimeout(() => router.push(path), delayMs);
    } else {
      router.push(path);
    }
  };

  return {
    redirect,
    getRoute,
    resolveRoute: getRoute,
    isActive,
  };
}

export { useRedirect };
