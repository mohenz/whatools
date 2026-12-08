"use client";

import Link from "next/link";
import { Accordion } from "@/components/ui/accordion";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Progress } from "@/components/ui/progress";
import type { FindingView } from "@/lib/item-view";
import type { ResultRow } from "@/lib/scan-view";
import type { ManualCheck, Project } from "@/lib/types";
import { ManualItem } from "./manual-item";
import { useManualCheck } from "./use-manual-check";

interface Props {
  scanId: string;
  project: Project;
  rows: ResultRow[]; // 사람이 확인해야 하는 항목만(수동확인 판정)
  allRows: ResultRow[];
  findings: Record<string, FindingView[]>;
  seed: ManualCheck[];
}

export function ManualCheckScreen({ scanId, project, rows, allRows, findings, seed }: Props) {
  const manual = useManualCheck(scanId, allRows, seed);
  const { total, checked } = manual.progress;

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
              <Link href={`/scans/${scanId}`}>{project.name}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>수동 점검</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-col gap-3">
        <h1 className="text-2xl leading-[34px] font-bold">수동 점검</h1>
        <p className="text-muted-foreground" data-numeric aria-live="polite">
          {total}개 중 {checked}개 확인
        </p>
        <Progress value={total === 0 ? 0 : Math.round((checked / total) * 100)} aria-label="수동 점검 진행률" className="max-w-md" />
      </div>

      {rows.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>사람이 확인할 항목이 없습니다</EmptyTitle>
            <EmptyDescription>이번 점검에서는 수동확인으로 판정된 항목이 없습니다.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <section aria-labelledby="manual-heading" className="flex flex-col gap-3">
          <h2 id="manual-heading" className="text-xl leading-[30px] font-semibold">
            확인할 항목
          </h2>
          <Accordion type="multiple" className="overflow-hidden rounded-lg border bg-card shadow-xs">
            {rows.map((r) => (
              <ManualItem key={r.rule.no} scanId={scanId} rule={r.rule} findings={findings[r.rule.no] ?? []} manual={manual} />
            ))}
          </Accordion>
        </section>
      )}
    </>
  );
}
