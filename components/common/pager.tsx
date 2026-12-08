import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  from: number;
  to: number;
  total: number;
  page: number;
  pages: number;
  onPage: (page: number) => void;
  suffix?: string;
}

// Bloom 10.4: 50개를 넘는 목록은 페이지네이션. 한 쪽뿐이면 이전·다음 버튼을 보이지 않는다.
export function Pager({ from, to, total, page, pages, onPage, suffix }: Props) {
  return (
    <nav aria-label="페이지 이동" className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <span data-numeric className="text-muted-foreground" aria-live="polite">
        {from} – {to} / {total}
        {suffix}
      </span>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="icon" aria-label="이전 페이지" disabled={page <= 1} onClick={() => onPage(page - 1)}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <span data-numeric>
            {page} / {pages}
          </span>
          <Button type="button" variant="outline" size="icon" aria-label="다음 페이지" disabled={page >= pages} onClick={() => onPage(page + 1)}>
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </nav>
  );
}
