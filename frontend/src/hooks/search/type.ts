type SearchQuery = {
  search?: string;
};

type SearchResult = {
  search: string;
  setSearch: (value: string) => void;
  query: SearchQuery;
};

type PaginationQuery = {
  page: number;
  limit: number;
};

type PaginationResult = {
  page: number;
  limit: number;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  query: PaginationQuery;
  handlePageChange: (params: { page: number; pageSize: number }) => void;
};

export type { SearchQuery, SearchResult, PaginationQuery, PaginationResult };
