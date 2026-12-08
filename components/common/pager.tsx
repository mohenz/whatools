"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { PAGE_SIZES, pageWindow, parsePageSize, type PageSize } from "@/lib/list";

interface Props {
  total: number;
  page: number;
  pages: number;
  pageSize: PageSize;
  onPage: (page: number) => void;
  onPageSize: (size: PageSize) => void;
  suffix?: string;
}

// pmotools 표준 페이징 + Bloom 10.4. 자료가 1건 이상이면 항상 표시한다.
// 표시 개수는 고른 뒤 [적용]을 눌러야 바뀐다(KWCAG 7.2.1: 입력만으로 화면이 바뀌지 않게).
export function Pager({ total, page, pages, pageSize, onPage, onPageSize, suffix }: Props) {
  const [draft, setDraft] = useState<PageSize>(pageSize);
  if (total === 0) return null;
  return (
    <nav aria-label="페이지 이동" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-lg border bg-card p-3 text-sm shadow-xs">
      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onPageSize(draft);
        }}
      >
        <Label htmlFor="page-size" className="text-muted-foreground">
          표시 개수
        </Label>
        <Select value={String(draft)} onValueChange={(v) => setDraft(parsePageSize(v))}>
          <SelectTrigger id="page-size" className="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((s) => (
              <SelectItem key={s} value={String(s)}>
                {s === "all" ? "전체" : `${s}개`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit" variant="outline">
          적용
        </Button>
      </form>

      {pages > 1 && (
        <ul className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
          {page > 1 && (
            <li>
              <Button type="button" variant="outline" onClick={() => onPage(page - 1)}>
                이전<span className="sr-only"> 페이지</span>
              </Button>
            </li>
          )}
          {pageWindow(page, pages).map((n) => (
            <li key={n}>
              <Button
                type="button"
                variant={n === page ? "default" : "outline"}
                size="icon"
                aria-current={n === page ? "page" : undefined}
                aria-label={n === page ? `${n}쪽, 현재 쪽` : `${n}쪽으로 이동`}
                onClick={() => n !== page && onPage(n)}
                data-numeric
              >
                {n}
              </Button>
            </li>
          ))}
          {page < pages && (
            <li>
              <Button type="button" variant="outline" onClick={() => onPage(page + 1)}>
                다음<span className="sr-only"> 페이지</span>
              </Button>
            </li>
          )}
        </ul>
      )}

      <span data-numeric className="text-muted-foreground" aria-live="polite">
        총 {total}건 · {page} / {pages} 페이지
        {suffix}
      </span>
    </nav>
  );
}
