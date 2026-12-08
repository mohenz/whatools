"use client";

import { useRef, useState } from "react";
import { ChevronDown, ChevronUp, CircleX, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { Finding, ScanPage } from "@/lib/types";

// 위반 줄은 줄 번호 왼쪽 아이콘 + 배경 + 테두리로 표시한다(색만으로 구분하지 않는다, KWCAG 5.4.1)
export function PageSourceTab({ page, findings }: { page: ScanPage; findings: Finding[] }) {
  const marks = new Map<number, Finding["verdict"]>();
  for (const f of findings) if (f.line > 0 && (!marks.has(f.line) || f.verdict === "위반")) marks.set(f.line, f.verdict);
  const lines = [...marks.keys()].sort((a, b) => a - b);
  const [cursor, setCursor] = useState(-1);
  const refs = useRef(new Map<number, HTMLLIElement>());

  function go(delta: 1 | -1) {
    if (lines.length === 0) return;
    const next = (cursor + delta + lines.length) % lines.length;
    setCursor(next);
    const el = refs.current.get(lines[next]);
    el?.scrollIntoView({ block: "center" });
    el?.focus();
  }

  if (page.source.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>이 페이지의 소스가 아직 없습니다</EmptyTitle>
          <EmptyDescription>점검 엔진이 소스를 저장하면 이곳에 줄 번호와 함께 표시됩니다.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" data-numeric>
          확인할 줄 {lines.length}건 ({lines.join(", ")})
        </p>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={() => go(-1)} disabled={lines.length === 0}>
            <ChevronUp aria-hidden="true" data-icon="inline-start" />
            이전 위반
          </Button>
          <Button type="button" variant="outline" onClick={() => go(1)} disabled={lines.length === 0}>
            <ChevronDown aria-hidden="true" data-icon="inline-start" />
            다음 위반
          </Button>
        </div>
      </div>
      <ol tabIndex={0} aria-label="HTML 소스" className="overflow-x-auto rounded-lg border bg-card shadow-xs py-2 font-mono text-[13px] leading-5">
        {page.source.map((s) => {
          const mark = marks.get(s.line);
          return (
            <li
              key={s.line}
              id={`L${s.line}`}
              tabIndex={-1}
              ref={(el) => {
                if (el) refs.current.set(s.line, el);
              }}
              className={`flex min-w-max items-start gap-3 border-l-4 px-3 py-0.5 ${mark ? "border-foreground bg-accent" : "border-transparent"}`}
            >
              <span className="flex w-5 shrink-0 justify-center pt-0.5" aria-hidden="true">
                {mark === "위반" ? <CircleX className="size-4" /> : mark === "수동확인" ? <Eye className="size-4" /> : null}
              </span>
              <span className="w-10 shrink-0 text-right text-muted-foreground select-none" data-numeric>
                {s.line}
              </span>
              <code className="whitespace-pre">
                {mark && <span className="sr-only">{mark} 줄. </span>}
                {s.text}
              </code>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
