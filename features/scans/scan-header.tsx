import Link from "next/link";
import { Braces, ChevronDown, CircleCheck, ClipboardCheck, Download, FileCode, FileSpreadsheet, RotateCw, Settings2 } from "lucide-react";
import { TargetBadge } from "@/components/common/badges";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatDateTime, formatPercent } from "@/lib/format";
import { summarize } from "@/lib/verdict";
import type { Project, Scan } from "@/lib/types";

const REPORTS = [
  { label: "HTML 보고서", Icon: FileCode },
  { label: "CSV 데이터", Icon: FileSpreadsheet },
  { label: "JSON 원본", Icon: Braces },
] as const;

interface Props {
  project: Project;
  scan?: Scan;
  history: Scan[];
  manualRemaining: number;
  canStart: boolean;
  onStart: () => void;
}

export function ScanHeader({ project, scan, history, manualRemaining, canStart, onStart }: Props) {
  const hasResult = !!scan && scan.results.length > 0;
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-2xl leading-[34px] font-bold break-words">{project.name}</h1>
          <div className="flex min-w-0 items-center gap-2">
            <TargetBadge type={project.targetType} />
            <span className="min-w-0 truncate font-mono text-[13px] text-muted-foreground" title={project.target}>
              {project.target}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canStart && (
            <Button type="button" size="lg" onClick={onStart}>
              <RotateCw aria-hidden="true" data-icon="inline-start" />
              {hasResult ? "다시 점검" : "점검 시작"}
            </Button>
          )}
          {hasResult && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" size="lg">
                  <Download aria-hidden="true" data-icon="inline-start" />
                  보고서 내려받기
                  <ChevronDown aria-hidden="true" data-icon="inline-end" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {REPORTS.map(({ label, Icon }) => (
                  <DropdownMenuItem key={label} asChild>
                    <a href={`/api/scans/${scan.id}/report?format=${label === "HTML 보고서" ? "html" : label === "CSV 데이터" ? "csv" : "json"}`}>
                      <Icon aria-hidden="true" />
                      {label}
                    </a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {history.length > 0 && scan && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline">
                <span className="text-muted-foreground">점검 이력:</span>
                {scan.startedAt ? formatDateTime(scan.startedAt) : "대기 중"}
                <ChevronDown aria-hidden="true" data-icon="inline-end" />
              </Button>
            </DropdownMenuTrigger>
            {/* KWCAG 7.2.1: 선택만으로 화면이 바뀌는 Select 대신, 눌러서 이동하는 링크 메뉴 */}
            <DropdownMenuContent align="start">
              {history.map((h) => {
                const rate = h.results.length ? summarize(h.results).rate : null;
                return (
                  <DropdownMenuItem key={h.id} asChild>
                    <Link href={`/scans/${h.id}`} aria-current={h.id === scan.id ? "true" : undefined}>
                      {h.id === scan.id && <CircleCheck aria-hidden="true" />}
                      {h.startedAt && formatDateTime(h.startedAt)}
                      <span className="ml-2 text-muted-foreground">{h.id === scan.id ? "현재" : rate == null ? "" : `준수율 ${formatPercent(rate)}`}</span>
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <Button asChild variant="ghost">
          <Link href={`/projects/${project.id}/edit`}>
            <Settings2 aria-hidden="true" data-icon="inline-start" />
            프로젝트 수정
          </Link>
        </Button>
        {hasResult && scan && (
          <Button asChild variant="ghost">
            <Link href={`/scans/${scan.id}/manual`}>
              <ClipboardCheck aria-hidden="true" data-icon="inline-start" />
              수동 점검 ({manualRemaining})
            </Link>
          </Button>
        )}
      </div>
    </section>
  );
}
