"use client";

import { useMemo } from "react";
import { Select } from "@/ui/input/select";
import { toOptions } from "@/ui/utils";
import { PaginationProps } from "./type";
import { useTheme } from "../../theme";

const Pagination: React.FC<PaginationProps> = ({
  page,
  pageSize,
  total,
  pageSizeOptions = [10, 20, 50, 100],
  onPageChange,
  onPageSizeChange,
  server = false,
}) => {
  const { pagination } = useTheme();
  const totalPages = Math.ceil(total / pageSize);

  const handleNext = () => {
    if (page >= totalPages) return;

    const newPage = page + 1;

    if (server) {
      onPageChange(newPage);
    } else {
      onPageChange(newPage);
    }
  };

  const handlePrev = () => {
    if (page <= 1) return;

    const newPage = page - 1;

    if (server) {
      onPageChange(newPage);
    } else {
      onPageChange(newPage);
    }
  };

  const handlePageSelect = (p: number) => {
    if (server) {
      onPageChange(p);
    } else {
      onPageChange(p);
    }
  };

  const handlePageSize = (val: any) => {
    const size = Number(val);

    if (server) {
      onPageSizeChange(size);
      onPageChange(1);
    } else {
      onPageSizeChange(size);
      onPageChange(1);
    }
  };
  const pages = useMemo(() => {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }, [totalPages]);

  return (
    <div className="flex items-center justify-between text-sm">
      <div className={pagination.textClassName}>
        Page {page} of {totalPages || 1}
      </div>

      <div className="flex items-center gap-2">
        <button
          disabled={page === 1}
          onClick={handlePrev}
          className={`px-3 py-1 rounded-lg disabled:opacity-40 ${pagination.buttonClassName}`}
        >
          Prev
        </button>

        <div className="flex items-center gap-1">
          {pages.map((p) => (
            <button
              key={p}
              onClick={() => handlePageSelect(p)}
              className={`px-3 py-1 rounded-lg ${
                page === p ? pagination.activeClassName : pagination.inactiveClassName
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <button
          disabled={page === totalPages || totalPages === 0}
          onClick={handleNext}
          className={`px-3 py-1 rounded-lg disabled:opacity-40 ${pagination.buttonClassName}`}
        >
          Next
        </button>

        <Select
          value={pageSize}
          onChange={handlePageSize}
          options={toOptions(pageSizeOptions)}
          className="input ml-2 rounded-lg border border-border px-2 py-1"
        />
      </div>
    </div>
  );
};

export default Pagination;
