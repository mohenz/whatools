"use client";

import Link from "next/link";
import { FolderPlus, FolderSearch, Plus, Search } from "lucide-react";
import { ScanStatusBadge, TargetBadge } from "@/components/common/badges";
import { Pager } from "@/components/common/pager";
import type { PageSize } from "@/lib/list";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatPercent } from "@/lib/format";
import type { ProjectListItem } from "@/server/repo";
import { useProjectSearch } from "./use-project-search";

const pick = (i: ProjectListItem) => [i.project.name, i.project.target];

function rateText(item: ProjectListItem) {
  return item.summary?.rate == null ? "-" : formatPercent(item.summary.rate);
}
function failText(item: ProjectListItem) {
  return item.summary ? `${item.summary.counts.위반}항목` : "-";
}
function dateText(item: ProjectListItem) {
  return item.scan?.startedAt ? formatDate(item.scan.startedAt) : "점검 전";
}

export function ProjectListScreen({ items, initialQuery, initialPage, initialPageSize }: { items: ProjectListItem[]; initialQuery: string; initialPage: number; initialPageSize: PageSize }) {
  const { query, setQuery, setPage, setPageSize, view, hasQuery, totalAll } = useProjectSearch(items, pick, initialQuery, initialPage, initialPageSize);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl leading-[34px] font-bold">프로젝트</h1>
        <Button asChild size="lg">
          <Link href="/projects/new">
            <Plus aria-hidden="true" data-icon="inline-start" />
            프로젝트 만들기
          </Link>
        </Button>
      </div>

      {totalAll === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderPlus aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>아직 프로젝트가 없습니다</EmptyTitle>
            <EmptyDescription>첫 프로젝트를 만들어 점검을 시작해 보세요.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="flex max-w-md flex-col gap-2">
            <Label htmlFor="project-search">프로젝트 검색</Label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="project-search"
                name="q"
                type="search"
                inputMode="search"
                autoComplete="off"
                spellCheck={false}
                placeholder="프로젝트 이름 또는 주소 입력"
                className="pl-9"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          {view.total === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FolderSearch aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>검색 조건에 맞는 프로젝트가 없습니다</EmptyTitle>
                <EmptyDescription>이름이나 주소를 다시 입력해 보세요.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              {/* 데스크톱: 표 */}
              <div className="hidden overflow-hidden rounded-lg border bg-card shadow-xs md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>이름</TableHead>
                      <TableHead>점검 대상</TableHead>
                      <TableHead>최근 점검</TableHead>
                      <TableHead className="text-right">준수율</TableHead>
                      <TableHead className="text-right">위반</TableHead>
                      <TableHead>상태</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {view.slice.map((item) => (
                      <TableRow key={item.project.id}>
                        <TableCell className="max-w-72 font-medium whitespace-normal">
                          <Link href={`/projects/${item.project.id}`} className="inline-flex min-h-9 items-center underline underline-offset-4 hover:no-underline">
                            {item.project.name}
                          </Link>
                        </TableCell>
                        <TableCell className="max-w-64 whitespace-normal">
                          <div className="flex min-w-0 items-center gap-2">
                            <TargetBadge type={item.project.targetType} />
                            <span className="min-w-0 truncate font-mono text-[13px]" title={item.project.target}>
                              {item.project.target}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{dateText(item)}</TableCell>
                        <TableCell className="text-right" data-numeric>
                          {rateText(item)}
                        </TableCell>
                        <TableCell className="text-right" data-numeric>
                          {failText(item)}
                        </TableCell>
                        <TableCell>{item.scan && <ScanStatusBadge status={item.scan.status} />}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* 모바일: 카드 목록 */}
              <ul className="flex flex-col gap-3 md:hidden">
                {view.slice.map((item) => (
                  <li key={item.project.id} className="flex flex-col gap-3 rounded-lg border bg-card shadow-xs p-4">
                    <Link href={`/projects/${item.project.id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline">
                      {item.project.name}
                    </Link>
                    <div className="flex min-w-0 items-center gap-2">
                      <TargetBadge type={item.project.targetType} />
                      <span className="min-w-0 truncate font-mono text-[13px]">{item.project.target}</span>
                    </div>
                    <dl className="grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <dt className="text-muted-foreground">최근 점검</dt>
                        <dd>{dateText(item)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">준수율</dt>
                        <dd data-numeric>{rateText(item)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">위반</dt>
                        <dd data-numeric>{failText(item)}</dd>
                      </div>
                    </dl>
                    {item.scan && (
                      <div>
                        <ScanStatusBadge status={item.scan.status} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              <Pager total={view.total} page={view.page} pages={view.pages} pageSize={view.pageSize} onPage={setPage} onPageSize={setPageSize} suffix={hasQuery ? " (검색 결과)" : ""} />
            </>
          )}
        </>
      )}
    </>
  );
}
