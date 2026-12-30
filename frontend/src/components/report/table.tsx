import DataGrid from "@/ui/datagrid";
import { DataGridType } from "@/ui/enum";
import { ColumnType } from "@/ui/type";

import { ReportQuery } from "./type";

type ReportTableProps<T> = {
  rows: T[];
  rowId: (row: T) => string;
  columns: ColumnType<T & { id: string }>[];
  query: ReportQuery;
  isLoading: boolean;
  isError: boolean;
};

const ReportTable = <T extends object>({
  rows,
  rowId,
  columns,
  query,
  isLoading,
  isError,
}: ReportTableProps<T>) => {
  if (!isLoading && !isError && rows.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing in these dates.</p>;
  }

  return (
    <DataGrid
      // Other dates start on the first page again
      key={`${query.from} ${query.to}`}
      type={DataGridType.TABLE}
      loading={isLoading}
      error={isError}
      data={rows.map((row) => ({ ...row, id: rowId(row) }))}
      columns={columns}
    />
  );
};

export { ReportTable };
