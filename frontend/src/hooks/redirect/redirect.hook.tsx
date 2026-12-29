import { useLocation, useNavigate, useParams } from "react-router-dom";

import { userBase } from "@/config/routes/_base";
import { resolveRoute } from "@/config/routes/resolve";

function useRedirect() {
  const navigate = useNavigate();
  const routeParams = useParams();
  const { pathname } = useLocation();
  const role = typeof routeParams?.role === "string" ? routeParams.role : undefined;

  const getRoute = (
    key: string,
    params: Record<string, string | number | boolean | null | undefined> = {},
  ) => {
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
  const redirect = (
    key: string,
    params: Record<string, string | number | boolean | null | undefined> = {},
    delayMs = 0,
  ) => {
    const path = getRoute(key, params);

    if (delayMs > 0) {
      setTimeout(() => navigate(path), delayMs);
    } else {
      navigate(path);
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
