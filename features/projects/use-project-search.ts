"use client";

import { useCallback, useMemo, useState } from "react";
import { filterByQuery, paginate } from "@/lib/list";

export function useProjectSearch<T>(items: T[], pick: (item: T) => string[], initialQuery: string, initialPage: number) {
  const [query, setQueryState] = useState(initialQuery);
  const [page, setPageState] = useState(initialPage);

  // Bloom 10.4: 검색어·페이지는 URL과 동기화(페이지 이동 없이 주소만 갱신)
  const syncUrl = useCallback((q: string, p: number) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, []);

  const filtered = useMemo(() => filterByQuery(items, query, pick), [items, query, pick]);
  const view = paginate(filtered, page);

  const setQuery = (q: string) => {
    setQueryState(q);
    setPageState(1);
    syncUrl(q, 1);
  };
  const setPage = (p: number) => {
    setPageState(p);
    syncUrl(query, p);
  };

  return { query, setQuery, setPage, view, hasQuery: query.trim().length > 0, totalAll: items.length };
}
