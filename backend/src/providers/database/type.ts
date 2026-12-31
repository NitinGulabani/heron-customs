import { Prisma } from "@/generated/prisma/client";

type Transaction = Prisma.TransactionClient;

type Audit = {
  id: number;
};

type DatabaseOptions = {
  audit?: Audit;
  transaction?: Transaction;
};

type BuildConditionParams = {
  condition?: object;
  audit?: Audit;
  softDelete?: boolean;
};

type PreventOptions = {
  enabled?: boolean;
  exclude?: string[];
  include?: string[];
};

type ModelDelegate = {
  name: string;
  create: (args: { data: unknown; select?: unknown }) => Promise<unknown>;
  createMany: (args: { data: unknown }) => Promise<unknown>;
  findFirst: (args: Record<string, unknown>) => Promise<unknown>;
  findMany: (args: Record<string, unknown>) => Promise<unknown[]>;
  update: (args: {
    where: unknown;
    data: unknown;
    select?: unknown;
  }) => Promise<unknown>;
  updateMany: (args: { where: unknown; data: unknown }) => Promise<unknown>;
  upsert: (args: {
    where: unknown;
    update: unknown;
    create: unknown;
    select?: unknown;
  }) => Promise<unknown>;
  delete: (args: { where: unknown }) => Promise<unknown>;
  deleteMany: (args: { where: unknown }) => Promise<unknown>;
  count: (args: { where: unknown }) => Promise<number>;
};

type CreateParams = DatabaseOptions & {
  model: { name: string };
  data: object | object[];
  select?: Record<string, unknown>;
  type?: string;
};

type FindParams = DatabaseOptions & {
  model: { name: string };
  condition?: object;
  query?: object;
  search?: string[];
  select?: Record<string, unknown>;
  exclude?: Record<string, boolean>;
  include?: Record<string, unknown>;
  sort?: unknown;
  type?: string;
  softDelete?: boolean;
};

type UpdateParams = DatabaseOptions & {
  model: { name: string };
  condition: object;
  data: object;
  select?: Record<string, unknown>;
  type?: string;
  upsert?: boolean;
  prevent?: boolean | PreventOptions;
  error?: boolean | string;
};

type RemoveParams = DatabaseOptions & {
  model: { name: string };
  condition: object;
  force?: boolean;
  cascade?: boolean;
  type?: string;
  prevent?: boolean | PreventOptions;
};

type ExistsParams = DatabaseOptions & {
  model: { name: string };
  condition: object;
};

type CountParams = DatabaseOptions & {
  model: { name: string };
  condition?: object;
};

type FindByIdParams = DatabaseOptions & {
  model: { name: string };
  id: string | number;
  condition?: object;
  select?: Record<string, unknown>;
  exclude?: Record<string, boolean>;
  include?: Record<string, unknown>;
  softDelete?: boolean;
};

type FindOrFailParams = DatabaseOptions & {
  model: { name: string };
  condition: object;
  message?: string;
  softDelete?: boolean;
};

type RestoreParams = DatabaseOptions & {
  model: { name: string };
  condition: object;
  type?: string;
};

type SyncItem = {
  id?: number | string;
  [key: string]: unknown;
};

type SyncBaseParams = {
  model: { name: string };
  data?: SyncItem[];
  condition?: Record<string, unknown>;
  softDelete?: boolean;
  sort?: boolean;
  audit?: Audit;
};

type SyncRelation = {
  model: { name: string };
  id: number;
  field: string;
};

type SyncParams =
  | (SyncBaseParams & {
      parentField: string;
      parentId: number | string;
      relation?: never;
    })
  | (SyncBaseParams & {
      parentField?: never;
      parentId?: never;
      relation: SyncRelation;
    });

type TransactionCallback = (transaction: Transaction) => Promise<unknown>;

type LockRowParams = {
  table: "organisations" | "users" | "ports" | "importers" | "declarations";
  id: number;
  organisationId: number;
  mode: "share" | "update";
};

type SortOrderParams = {
  model: { name: string };
  condition?: Record<string, unknown>;
  previous?: string | number | null;
  next?: string | number | null;
};

type HasRelationParams = {
  model: string;
  values: Record<string, unknown>;
  softDelete?: boolean;
  transaction?: Transaction;
  prevent?: boolean | PreventOptions;
};

type RelationField = {
  model: string;
  fields: string[];
  referencedFields: string[];
};

type CascadeRemoveParams = {
  model: string;
  values: Record<string, unknown>;
  client: Record<string, unknown>;
  audit?: { id?: number };
  visited?: Set<string>;
};

type NestedQueryArgs = {
  where?: Record<string, unknown>;
  include?: Record<string, unknown>;
  select?: Record<string, unknown>;
  [key: string]: unknown;
};

export type {
  Transaction,
  Audit,
  DatabaseOptions,
  BuildConditionParams,
  CreateParams,
  FindParams,
  UpdateParams,
  RemoveParams,
  ExistsParams,
  CountParams,
  FindByIdParams,
  FindOrFailParams,
  RestoreParams,
  TransactionCallback,
  SyncItem,
  SyncParams,
  SyncRelation,
  SyncBaseParams,
  LockRowParams,
  SortOrderParams,
  HasRelationParams,
  RelationField,
  CascadeRemoveParams,
  PreventOptions,
  NestedQueryArgs,
  ModelDelegate,
};
