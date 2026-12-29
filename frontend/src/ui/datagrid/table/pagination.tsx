"use client";

import { ChangeEvent, useMemo } from "react";
import { useTableContext } from "./context";
import { Select } from "../../input/select";
import { toOptions } from "@/lib/formatter";
import { useTheme } from "../../theme";
import { InputVariant } from "@/ui/input/base";

const Pagination = () => {
  const { pagination: paginationTheme } = useTheme();
  const { pageSizeOptions, pagination, actions, server } = useTableContext();
  const { changePage } = actions;
  const { page, setPage, setPageSize, pageSize, total } = pagination;
  const totalPages = Math.ceil(total / pageSize);

  const handleNext = () => {
    const newPage = page + 1;
    setPage(newPage);

    if (server) {
      changePage({ page: newPage, pageSize });
    }
  };

  const handlePrev = () => {
    const newPage = page - 1;
    setPage(newPage);

    if (server) {
      changePage({ page: newPage, pageSize });
    }
  };

  const handlePageSelect = (p: number) => {
    setPage(p);

    if (server) {
      changePage({ page: p, pageSize });
    }
  };

  const handlePageSize = (e: ChangeEvent<HTMLSelectElement>) => {
    const pageSize = Number(e);
    setPageSize(pageSize);
    setPage(1);
    if (server) {
      changePage({ page: 1, pageSize });
    }
  };

  const pages = useMemo(() => {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }, [totalPages]);

  return (
    <>
      {/* Pagination */}
      <div className="flex items-center justify-between text-sm">
        <div className={paginationTheme.textClassName}>
          Page {page} of {totalPages}
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={page === 1}
            onClick={handlePrev}
            className={`px-3 py-1 rounded-lg disabled:opacity-40 ${paginationTheme.buttonClassName}`}
          >
            Prev
          </button>

          {/* Page Numbers */}
          <div className="flex items-center gap-1">
            {pages.map((p) => (
              <button
                key={p}
                onClick={() => handlePageSelect(p)}
                className={`px-3 py-1 rounded-lg ${page === p ? paginationTheme.activeClassName : paginationTheme.inactiveClassName}`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            disabled={page === totalPages}
            onClick={handleNext}
            className={`px-3 py-1 rounded-lg disabled:opacity-40 ${paginationTheme.buttonClassName}`}
          >
            Next
          </button>

          <Select
            value={pageSize}
            name="pagination"
            onChange={handlePageSize}
            variant={InputVariant.NORMAL}
            options={toOptions(pageSizeOptions)}
            className=" ml-2 rounded-lg  w-fit px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>
    </>
  );
};

export default Pagination;
