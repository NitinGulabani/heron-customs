import { route } from "./routes";

type RouteMeta = {
  params: string[];
};

type ResourceActions = {
  list?: boolean;
  create?: boolean;
  edit?: boolean;
  view?: boolean;
};

type Routes = ReturnType<typeof route>;
type RouteKey<T = Routes> = {
  [K in keyof T]: T[K] extends string ? K & string : T[K] extends object ? `${K & string}.${RouteKey<T[K]>}` : never;
}[keyof T];
export type { RouteMeta, ResourceActions, Routes, RouteKey };
