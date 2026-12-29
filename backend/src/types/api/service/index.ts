import { AuthUser } from "@/types/auth";

type BaseType = {
  user?: AuthUser | null;
};

type CreateType = BaseType & {
  data: object | object[];
  bulk?: boolean;
};

type ListType = BaseType & {
  query?: Record<string, unknown>;
};

type SearchType = BaseType & {
  query?: Record<string, unknown>;
};

type DetailType = BaseType & {
  id: number;
  query?: Record<string, unknown>;
};

type UpdateType = BaseType & {
  id: number;
  data: object;
  bulk?: boolean;
  query?: Record<string, unknown>;
};

type StatusType = Omit<UpdateType, "data"> & {
  status: boolean | string;
  query?: Record<string, unknown>;
};

type RemoveType = BaseType & {
  id: number;
  bulk?: boolean;
  query?: Record<string, unknown>;
};

export type {
  BaseType,
  CreateType,
  ListType,
  SearchType,
  DetailType,
  UpdateType,
  StatusType,
  RemoveType,
};
