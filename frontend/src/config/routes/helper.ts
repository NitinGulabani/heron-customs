import { ResourceActions, RouteMeta } from "./type";

const ROUTE_META = Symbol("route-meta");

const buildRoute = (path: string, params?: Record<string, string>) => {
  let url = path.startsWith("/") ? path : `/${path}`;

  if (!params) {
    return url;
  }

  return Object.entries(params).reduce(
    (result, [key, value]) => result.replace(`:${key}`, String(value)),
    url,
  );
};

function dynamic<T extends (...args: any[]) => string>(
  fn: T,
  params: string[],
) {
  (fn as any)[ROUTE_META] = {
    params,
  } satisfies RouteMeta;

  return fn;
}

function getRouteMeta(fn: unknown): RouteMeta | null {
  if (typeof fn !== "function") {
    return null;
  }

  return (fn as any)[ROUTE_META] ?? null;
}

const resource = (
  base: string,
  param: string,
  actions: ResourceActions = {},
) => {
  const { list = true, create = true, edit = true, view = true } = actions;

  return {
    ...(list && {
      list: `${base}`,
    }),

    ...(create && {
      create: `${base}/create`,
    }),

    ...(edit && {
      edit: dynamic(
        (value: string | number) => `${base}/update/${value}`,
        [param],
      ),
    }),

    ...(view && {
      view: dynamic(
        (value: string | number) => `${base}/view/${value}`,
        [param],
      ),
    }),
  };
};
function findRoute(routes: any, key: string) {
  return key.split(".").reduce((obj, part) => obj?.[part], routes);
}

export { buildRoute, dynamic, getRouteMeta, resource, findRoute };
