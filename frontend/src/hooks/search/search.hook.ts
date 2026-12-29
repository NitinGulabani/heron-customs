import { useMemo, useState } from "react";

import { SearchQuery, SearchResult } from "./type";

const useSearch = (): SearchResult => {
  const [search, setSearch] = useState("");

  const query = useMemo((): SearchQuery => {
    const term = search.trim();
    return term ? { search: term } : {};
  }, [search]);

  return {
    search,
    setSearch,
    query,
  };
};

export default useSearch;
