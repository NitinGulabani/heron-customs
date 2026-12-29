import { DataGridBaseProps, PaginationParams } from "../type";

/* Table Headers */
type TableHeaderProps = {
  children?: React.ReactNode;
};

/* Table Columns */
type ColumnProps = {
  value: React.ReactNode;
  sort?: boolean;
  filter?: boolean;
  search?: boolean;
  className?: string;
  fallback: string;
};
type ColumnType<T> = {
  header: string;
  key?: keyof T;
  render?: (value: any, row: T, index: number) => React.ReactNode;
  className?: string;
};

type SelectionParams<T> = {
  selectedRows: T[];
  selectedIds: (string | number)[];
};

type TableProps<T extends { id: string | number }> = DataGridBaseProps<T> & {
  total?: number;
  page?: number;
  pageSize?: number;
  onSelection?: (params: SelectionParams<T>) => void;
  columns?: ColumnType<T>[];
  pageSizeOptions?: number[];
  selection?: boolean;
  getRowClassName?: (row: T) => string | undefined;
};

/* Table Context */
type TableContextType = unknown;
type TableContextValue<T> = {
  data: T[];
  columns: ColumnType<T>[];
  pageSizeOptions: number[];
  server: boolean;
  getRowClassName?: (row: T) => string | undefined;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    setPage: (state: any) => void;
    setPageSize: (state: any) => void;
    enabled: boolean;
  };

  selection: {
    enable: boolean;
    selectedRows: Set<string | number>;
    toggleRow: (id: string | number) => void;
    toggleAll: () => void;
  };

  actions: {
    changePage: (params: PaginationParams<T>) => void;
  };
};

type LoaderProps = {
  rows?: number;
  columnsLength: number;
};

export type {
  ColumnType,
  ColumnProps,
  TableProps,
  TableHeaderProps,
  TableContextType,
  TableContextValue,
  LoaderProps,
};
