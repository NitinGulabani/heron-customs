import { useEffect, useMemo, useState } from "react";
import { TableContextValue, TableProps } from "./type";
import { TableContext } from "./context";
import TableHeader from "./table-header";
import { TableBody } from "./table-body";
import Pagination from "./pagination";
import TableLoader from "./loader";

function Table<T extends { id: string | number }>({
  data,
  columns,
  pageSizeOptions = [10, 20, 50, 75, 100],
  selection = false,
  pagination = true,
  server = false,
  total,
  page: outerPage,
  onPageChange,
  onSelection,
  loading = false,
  fallback,
  error,
  getRowClassName,
}: TableProps<T>) {
  const [page, setPage] = useState(1);

  // A new filter goes back to the first page from outside the table
  useEffect(() => {
    if (outerPage) setPage(outerPage);
  }, [outerPage]);

  const [pageSize, setPageSize] = useState(pageSizeOptions[0]);
  const computedTotal = server ? total : data?.length;
  const [selectedRows, setSelectedRows] = useState<Set<string | number>>(new Set());

  const tableData = useMemo(() => {
    if (!pagination) return data;
    const start = (page - 1) * pageSize;
    return data?.slice(start, start + pageSize);
  }, [data, page, pageSize, pagination]);

  if (loading) {
    return <TableLoader columnsLength={columns?.length ?? 0} rows={pageSizeOptions?.[0]} />;
  }

  if (error) {
    return fallback ?? <div className="p-6 text-center text-muted-foreground">No data available</div>;
  }

  const notifySelection = (updated: Set<string | number>) => {
    if (!selection || !onSelection) return;

    const selectedIds = Array.from(updated);
    const selectedRowsData = data.filter((row) => updated.has(row.id));

    onSelection({
      selectedIds,
      selectedRows: selectedRowsData,
    });
  };

  const toggleRow = (id: string | number) => {
    setSelectedRows((prev) => {
      const updated = new Set(prev);
      updated.has(id) ? updated.delete(id) : updated.add(id);

      notifySelection(updated);
      return updated;
    });
  };

  const toggleAll = () => {
    setSelectedRows((prev) => {
      const allSelected = tableData.every((row: T) => prev.has(row.id));

      const updated = new Set(prev);

      if (allSelected) {
        tableData.forEach((row) => updated.delete(row.id));
      } else {
        tableData.forEach((row) => updated.add(row.id));
      }

      notifySelection(updated);
      return updated;
    });
  };

  /* Table Context for Components */
  const context: TableContextValue<T> = {
    data: data,
    columns: columns ?? [],
    pageSizeOptions: pageSizeOptions ?? [5, 10, 20],
    server,
    getRowClassName,

    pagination: {
      enabled: pagination,
      page,
      pageSize,
      total: Number(computedTotal),
      setPage,
      setPageSize,
    },

    selection: {
      enable: selection,
      selectedRows,
      toggleRow,
      toggleAll,
    },

    actions: {
      changePage: onPageChange ?? (() => {}),
    },
  };

  return (
    <TableContext.Provider value={context as TableContextValue<T>}>
      <div className="w-full space-y-4">
        <div className="overflow-x-auto rounded border border-gray-500/30 shadow-md">
          <table className="min-w-full text-sm text-left">
            <TableHeader />
            <TableBody />
          </table>
        </div>
        {pagination && <Pagination />}
      </div>
    </TableContext.Provider>
  );
}

export default Table;
