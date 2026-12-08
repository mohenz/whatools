"use client";

import Link from "next/link";
import { ChevronDown, CircleX, Eye, Search } from "lucide-react";
import { AdvisoryBadge, ModeBadge, VerdictBadge } from "@/components/common/badges";
import { Pager } from "@/components/common/pager";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { IMPLEMENTED } from "@/engine/rules";
import { findingCounts, type FindingFilter, type FindingView } from "@/lib/item-view";
import type { ResultRow } from "@/lib/scan-view";
import type { Project } from "@/lib/types";
import { FindingCard } from "./finding-card";
import { useItemDetail } from "./use-item-detail";

interface Props {
  scanId: string;
  project: Project;
  row: ResultRow;
  findings: FindingView[];
  initialFilter: FindingFilter;
}

export function ItemDetailScreen({ scanId, project, row, findings, initialFilter }: Props) {
  const { rule, verdict } = row;
  const { filter, setFilter, query, setQuery, view, groups, setPage, setPageSize } = useItemDetail(findings, initialFilter);
  const counts = findingCounts(findings);
  let number = 0;

  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/projects">프로젝트</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={`/scans/${scanId}`}>{project.name} · 점검 결과</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{rule.no}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <section className="flex flex-col gap-3">
        <h1 className="text-2xl leading-[34px] font-bold">
          {rule.no} {rule.name}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <VerdictBadge verdict={verdict} />
          <ModeBadge mode={rule.mode} />
          {rule.advisory && <AdvisoryBadge />}
        </div>
        <p className="max-w-3xl">{rule.statement}</p>
      </section>

      <Collapsible className="rounded-lg border bg-card shadow-xs">
        <CollapsibleTrigger asChild>
          <Button type="button" variant="ghost" className="w-full justify-between px-4">
            이 항목은 무엇을 확인하나요
            <ChevronDown aria-hidden="true" data-icon="inline-end" className="transition-transform [[data-state=open]_&]:rotate-180" />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="flex max-w-3xl flex-col gap-2 border-t p-4">
            <p>{rule.howTo}</p>
            <p className="text-sm text-muted-foreground">출처: 「웹 접근성을 고려한 콘텐츠 제작기법 2.2 개정판」, 한국지능정보사회진흥원</p>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {findings.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>
              {!IMPLEMENTED.has(rule.no) ? "이 항목은 자동 점검이 아직 지원되지 않습니다" : verdict === "해당없음" ? "이 사이트에는 해당하는 요소가 없습니다" : verdict === "수동확인" ? "사람이 확인해야 하는 항목입니다" : "이 항목에서 발견된 위반이 없습니다"}
            </EmptyTitle>
            <EmptyDescription>
              {!IMPLEMENTED.has(rule.no)
                ? "도구가 판단하지 못한 항목이라 준수로 표시하지 않았습니다. 위의 \"이 항목은 무엇을 확인하나요\"를 참고해 사람이 직접 확인해 주세요."
                : verdict === "준수"
                  ? "점검한 모든 페이지가 이 항목을 지키고 있습니다."
                  : verdict === "수동확인"
                    ? "자동 검사는 일부 신호만 확인합니다. 전체 기준을 충족하는지는 사람이 직접 확인해 주세요."
                    : "확인할 내용이 생기면 이곳에 표시됩니다."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <section aria-label="발견 목록 필터" className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <ToggleGroup type="single" variant="outline" value={filter} onValueChange={setFilter} aria-label="판정별 필터" className="flex flex-wrap justify-start gap-2">
              <ToggleGroupItem value="전체">
                전체 <span data-numeric>{counts.전체}</span>
              </ToggleGroupItem>
              <ToggleGroupItem value="위반">
                <CircleX aria-hidden="true" />
                위반 <span data-numeric>{counts.위반}</span>
              </ToggleGroupItem>
              <ToggleGroupItem value="수동확인">
                <Eye aria-hidden="true" />
                수동확인 <span data-numeric>{counts.수동확인}</span>
              </ToggleGroupItem>
            </ToggleGroup>
            <div className="flex w-full flex-col gap-2 md:max-w-sm">
              <Label htmlFor="page-filter">페이지 주소 검색</Label>
              <div className="relative">
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="page-filter" name="q" type="search" inputMode="search" autoComplete="off" spellCheck={false} placeholder="예: /notice" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
            </div>
          </section>

          {view.total === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyTitle>조건에 맞는 발견이 없습니다</EmptyTitle>
                <EmptyDescription>판정 필터나 페이지 주소 검색어를 바꿔 보세요.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <section aria-label="발견 목록" className="flex flex-col gap-6">
              {groups.map((group) => (
                <div key={group.pageId} className="flex flex-col gap-3">
                  <h2 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-base font-semibold">
                    <Link href={`/scans/${scanId}/pages/${group.pageId}`} className="inline-flex min-h-11 items-center font-mono text-[13px] font-normal break-all underline underline-offset-4 hover:no-underline md:min-h-9">
                      {group.pageTarget}
                    </Link>
                    <span className="text-sm font-normal text-muted-foreground" data-numeric>
                      발견 {group.findings.length}건
                    </span>
                  </h2>
                  <ul className="flex flex-col gap-3">
                    {group.findings.map((f) => (
                      <FindingCard key={f.id} scanId={scanId} finding={f} advisory={rule.advisory} number={++number} />
                    ))}
                  </ul>
                </div>
              ))}
              <Pager total={view.total} page={view.page} pages={view.pages} pageSize={view.pageSize} onPage={setPage} onPageSize={setPageSize} />
            </section>
          )}
        </>
      )}
    </>
  );
}
