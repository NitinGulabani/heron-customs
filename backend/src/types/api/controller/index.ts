import { RequestContext } from "@/types/system";

type ControllerContext<
  TData = any,
  TQuery = Record<string, any>,
  TParams = Record<string, any>,
> = RequestContext & {
  data: TData;
  query: TQuery;
  params: TParams;
};

type CreateContext<
  TData = object | object[],
  TQuery = Record<string, any>,
> = ControllerContext<TData, TQuery>;

type ListContext<TQuery = Record<string, any>> = ControllerContext<any, TQuery>;

type SearchContext<TQuery = Record<string, any>> = ControllerContext<
  any,
  TQuery
>;

type DetailContext<
  TParams = {
    id: number;
  },
> = ControllerContext<any, Record<string, any>, TParams>;

type UpdateContext<
  TData = object,
  TQuery = Record<string, any>,
  TParams = {
    id: number;
  },
> = ControllerContext<TData, TQuery, TParams>;

type RemoveContext<
  TQuery = Record<string, any>,
  TParams = {
    id: number;
  },
> = ControllerContext<any, TQuery, TParams>;

type RestoreContext<
  TQuery = Record<string, any>,
  TParams = {
    id: number;
  },
> = ControllerContext<any, TQuery, TParams>;

type UpdateStatusContext = Omit<UpdateContext, "data"> & {
  status: boolean;
};

export type {
  ControllerContext,
  CreateContext,
  ListContext,
  SearchContext,
  DetailContext,
  UpdateContext,
  RemoveContext,
  RestoreContext,
  UpdateStatusContext,
};
