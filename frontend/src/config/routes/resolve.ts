import { buildRoute, findRoute, getRouteMeta } from "./helper";
import { route } from "./routes";

const resolveRoute = (key: string, params: Record<string, any> = {}) => {
  let target = findRoute(route(params.role ?? "home"), key);

  if (target === undefined || target === null) {
    throw new Error(`Route '${key}' not found`);
  }

  if (typeof target === "object" && "list" in target && typeof target.list === "string") {
    target = target.list;
  }

  if (typeof target === "string") {
    return buildRoute(target, params);
  }

  if (typeof target === "function") {
    const meta = getRouteMeta(target);

    return target(...(meta?.params.map((name) => params[name]) ?? []));
  }

  throw new Error(`Route '${key}' is not navigable`);
};

export { resolveRoute };
