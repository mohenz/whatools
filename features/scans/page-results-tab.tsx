"use client";

import Link from "next/link";
import { useState } from "react";
import { ListFilter } from "lucide-react";
import { VerdictBadge } from "@/components/common/badges";
import { Toggle } from "@/components/ui/toggle";
import { pageRows, sortByPriority } from "@/lib/page-view";
import type { Finding } from "@/lib/types";

export function PageResultsTab({ scanId, findings }: { scanId: string; findings: Finding[] }) {
  const [priority, setPriority] = useState(true);
  const rows = pageRows(findings);
  const shown = priority ? sortByPriority(rows) : rows;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{priority ? "위반 및 수동확인 항목이 먼저 표시됩니다." : "지침서 번호 순서로 표시됩니다."}</p>
        <Toggle variant="outline" pressed={priority} onPressedChange={setPriority}>
          <ListFilter aria-hidden="true" />
          위반·수동확인 우선
        </Toggle>
      </div>
      <ul className="overflow-hidden rounded-lg border bg-card shadow-xs">
        {shown.map((r) => (
          <li key={r.rule.no} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 not-last:border-b px-4 py-1">
            <Link href={`/scans/${scanId}/items/${r.rule.no}`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:no-underline md:min-h-9">
              {r.rule.no} {r.rule.name}
            </Link>
            <span className="flex items-center gap-2 py-1">
              {(r.fail > 0 || r.manual > 0) && (
                <span className="text-sm text-muted-foreground" data-numeric>
                  {r.fail > 0 ? `위반 ${r.fail}건` : `수동확인 ${r.manual}건`}
                </span>
              )}
              <VerdictBadge verdict={r.verdict} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
