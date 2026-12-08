"use client";

import { ChevronDown, CircleCheck, CircleX, ClipboardList, Eye, Minus, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { IMPLEMENTED } from "@/engine/rules";
import { formatCount, formatPercent } from "@/lib/format";
import { RULES } from "@/lib/kwcag";
import { filterCounts, groupRows, type ResultRow, type VerdictFilter } from "@/lib/scan-view";
import type { Project, Scan, Verdict } from "@/lib/types";
import { summarize } from "@/lib/verdict";
import { ResultGroups } from "./result-groups";
import { ScanHeader } from "./scan-header";
import { ScanNotice, ScanProgress } from "./scan-progress";
import { isRunning, useScanResult } from "./use-scan-result";

const FILTER_ICON: Record<Verdict, typeof CircleX> = { 위반: CircleX, 수동확인: Eye, 준수: CircleCheck, 해당없음: Minus };

interface Props {
  project: Project;
  scan?: Scan;
  history: Scan[];
  rows: ResultRow[];
  manualRemaining: number;
  initialFilter: VerdictFilter;
}

export function ScanResultScreen({ project, scan, history, rows, manualRemaining, initialFilter }: Props) {
  const { filter, setFilter, live, workerAlive, starting, start, cancel } = useScanResult(scan, project.id, initialFilter);
  const hasResults = !!scan && scan.results.length > 0;
  const running = !!live && (isRunning(live.status) || live.status === "대기");
  const showResults = hasResults && !running; // 취소한 점검도 취소 전까지의 결과를 보여 준다
  const summary = hasResults ? summarize(scan.results) : null;
  const counts = filterCounts(rows);
  const groups = groupRows(rows, filter);
  const filteredTotal = groups.reduce((n, g) => n + g.rows.length, 0);

  return (
    <>
      <ScanHeader project={project} scan={scan} history={history} manualRemaining={manualRemaining} canStart={!running && !starting} onStart={start} />

      {live && running && <ScanProgress live={live} workerAlive={workerAlive} onCancel={cancel} />}
      {live && <ScanNotice live={live} />}

      {!scan && (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ClipboardList aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>아직 점검한 적이 없습니다</EmptyTitle>
            <EmptyDescription>점검 시작을 눌러 33개 검사항목 점검을 시작해 보세요.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {scan && running && !hasResults && (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>점검이 끝나면 결과가 표시됩니다</EmptyTitle>
            <EmptyDescription>점검하는 동안 다른 화면으로 이동해도 점검은 계속됩니다.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {showResults && summary && scan && (
        <>
          {scan.blocked && scan.blocked.length > 0 && (
            <Alert>
              <TriangleAlert aria-hidden="true" />
              <AlertTitle>허용되지 않은 주소로 가는 요청 {scan.blocked.reduce((n, b) => n + b.count, 0)}건을 막았습니다</AlertTitle>
              <AlertDescription>
                <span className="block font-mono text-[13px] break-all">{scan.blocked.map((b) => `${b.host}(${b.count}건)`).join(", ")}</span>
                <span className="block">
                  이 사이트가 위 주소에서 데이터를 가져오는 경우 점검한 화면이 실제와 달라 결과가 부정확할 수 있습니다. 관리자가 설정에서 해당 호스트를 허용한 뒤 다시 점검해 주세요.
                </span>
              </AlertDescription>
            </Alert>
          )}
          <section aria-label="점검 요약" className="flex flex-col gap-2">
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-base" data-numeric>
              <strong className="text-lg">준수율 {summary.rate == null ? "-" : formatPercent(summary.rate)}</strong>
              <span className="text-muted-foreground">(준수 {summary.counts.준수} / 판정 {summary.judged})</span>
              <span aria-hidden="true">·</span>
              <span>위반 {summary.counts.위반}항목</span>
              <span aria-hidden="true">·</span>
              <span>수동확인 {summary.counts.수동확인}항목</span>
              <span aria-hidden="true">·</span>
              <span>{formatCount(scan.totalPages)}쪽 점검</span>
            </p>
            <p className="text-[13px] leading-5 text-muted-foreground">준수율 = 준수 항목 ÷ (준수 + 위반 항목)이며, 사람이 확인해야 하는 수동확인 항목은 분모에서 제외합니다.</p>
            <p className="text-[13px] leading-5 text-muted-foreground">
              자동 점검을 지원하는 항목은 {IMPLEMENTED.size}개입니다. 나머지 {RULES.length - IMPLEMENTED.size}개 항목은 도구가 판단하지 못해 준수로 표시하지 않고 수동확인으로 두었습니다.
            </p>
          </section>

          <section aria-label="판정 필터">
            <ToggleGroup type="single" variant="outline" value={filter} onValueChange={setFilter} aria-label="판정별 필터" className="flex flex-wrap justify-start gap-2">
              <ToggleGroupItem value="전체">
                전체 <span data-numeric>{counts.전체}</span>
              </ToggleGroupItem>
              {(["위반", "수동확인", "준수", "해당없음"] as const).map((v) => {
                const Icon = FILTER_ICON[v];
                return (
                  <ToggleGroupItem key={v} value={v}>
                    <Icon aria-hidden="true" />
                    {v} <span data-numeric>{counts[v]}</span>
                  </ToggleGroupItem>
                );
              })}
            </ToggleGroup>
          </section>

          <section aria-labelledby="results-heading" className="flex flex-col gap-3">
            <h2 id="results-heading" className="text-xl leading-[30px] font-semibold">
              KWCAG 2.2 33개 검사항목 결과
            </h2>
            {filteredTotal === 0 ? (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyTitle>이 판정에 해당하는 항목이 없습니다</EmptyTitle>
                </EmptyHeader>
              </Empty>
            ) : (
              /* 필터가 바뀌면 아코디언을 새로 그린다: Radix는 열릴 때만 내용 높이를 재서, 그대로 두면 줄어든 뒤에도 옛 높이의 빈 공간이 남는다 */
              
              <ResultGroups key={filter} scanId={scan.id} groups={groups} />
            )}
          </section>

          {scan.uncollected.length > 0 && (
            <section aria-label="수집하지 못한 항목">
              <Collapsible className="rounded-lg border bg-card shadow-xs">
                <CollapsibleTrigger asChild>
                  <Button type="button" variant="ghost" className="w-full justify-between px-4">
                    <span className="flex items-center gap-2">
                      <TriangleAlert aria-hidden="true" className="text-warning" />
                      수집하지 못한 항목 {scan.uncollected.length}건
                    </span>
                    <ChevronDown aria-hidden="true" data-icon="inline-end" className="transition-transform [[data-state=open]_&]:rotate-180" />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <ul className="flex flex-col gap-3 border-t p-4">
                    {scan.uncollected.map((u) => (
                      <li key={u.target} className="flex flex-col gap-1">
                        <span className="font-mono text-[13px] break-all">{u.target}</span>
                        <span className="text-sm text-muted-foreground">{u.reason}</span>
                      </li>
                    ))}
                  </ul>
                </CollapsibleContent>
              </Collapsible>
            </section>
          )}
        </>
      )}
    </>
  );
}
