import { QueryType } from "@/enums/database";
import { Audit } from "@/providers/database";
import { PreventOptions } from "@/providers/database/type";

type RepositoryOptions = {
  audit?: Audit;
  query?: object;
  force?: boolean;
};

type CreateParams = RepositoryOptions & {
  data: object;
  select?: Record<string, unknown>;
};

type CreateManyParams = RepositoryOptions & {
  data: object[];
};

type FindParams = RepositoryOptions & {
  condition?: object;
  query?: object;
  search?: string[];
  select?: Record<string, unknown>;
  exclude?: Record<string, boolean>;
  include?: Record<string, unknown>;
  sort?: object | string;
  type?: QueryType;
  softDelete?: boolean;
};

type FindByIdParams = RepositoryOptions & {
  id: number;
  select?: Record<string, unknown>;
  exclude?: Record<string, boolean>;
  include?: Record<string, unknown>;
  condition?: object;
  softDelete?: boolean;
};

type UpdateParams = RepositoryOptions & {
  id?: number;
  data: object;
  select?: Record<string, unknown>;
  condition?: object;
  upsert?: boolean;
  prevent?: boolean;
  error?: boolean;
};

type UpdateManyParams = Omit<RepositoryOptions, "data"> & {
  condition: object;
  data: object;
  upsert?: boolean;
};

type RemoveParams = RepositoryOptions & {
  id?: number;
  condition?: object;
  cascade?: boolean;
  prevent?: boolean | PreventOptions;
};

type RemoveManyParams = RepositoryOptions & {
  condition: object;
};

export type {
  RepositoryOptions,
  CreateParams,
  CreateManyParams,
  FindParams,
  FindByIdParams,
  UpdateParams,
  UpdateManyParams,
  RemoveParams,
  RemoveManyParams,
};
