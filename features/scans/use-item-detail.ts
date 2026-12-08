"use client";

import { useMemo, useState } from "react";
import { filterFindings, groupByPage, type FindingFilter, type FindingView } from "@/lib/item-view";
import { DEFAULT_PAGE_SIZE, paginate, type PageSize } from "@/lib/list";

export function useItemDetail(findings: FindingView[], initialFilter: FindingFilter) {
  const [filter, setFilterState] = useState<FindingFilter>(initialFilter);
  const [query, setQueryState] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState<PageSize>(DEFAULT_PAGE_SIZE);

  const filtered = useMemo(() => filterFindings(findings, filter, query), [findings, filter, query]);
  const view = paginate(filtered, page, pageSize);
  const groups = groupByPage(view.slice);

  function setFilter(next: string) {
    if (!next) return; // 같은 항목을 다시 눌러 해제되면 현재 필터 유지
    setFilterState(next as FindingFilter);
    setPage(1);
    const params = new URLSearchParams(window.location.search);
    if (next === "전체") params.delete("judge");
    else params.set("judge", next);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }

  return { filter, setFilter, query, setQuery: (q: string) => { setQueryState(q); setPage(1); }, view, groups, setPage, setPageSize: (size: PageSize) => { setPageSizeState(size); setPage(1); } };
}
