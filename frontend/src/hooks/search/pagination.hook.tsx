import { useMemo, useState } from "react";

import { PaginationParams } from "@/ui/type";

import { PaginationQuery, PaginationResult } from "./type";

const DEFAULT_LIMIT = 10;

const usePagination = (initialLimit = DEFAULT_LIMIT): PaginationResult => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(initialLimit);

  const query = useMemo(
    (): PaginationQuery => ({
      page,
      limit,
    }),
    [page, limit],
  );

  const handlePageChange = ({
    page: nextPage,
    pageSize,
  }: PaginationParams<unknown>) => {
    setPage(nextPage);
    setLimit(pageSize);
  };

  return {
    page,
    limit,
    setPage,
    setLimit,
    query,
    handlePageChange,
  };
};

export default usePagination;
