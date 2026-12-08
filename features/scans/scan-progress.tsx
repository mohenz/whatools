import { Ban, TriangleAlert } from "lucide-react";
import { ScanStatusBadge } from "@/components/common/badges";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatCount } from "@/lib/format";
import type { Live } from "./use-scan-result";

export function ScanProgress({ live, workerAlive, onCancel }: { live: Live; workerAlive: boolean; onCancel: () => void }) {
  const pct = live.total === 0 ? 0 : Math.round((live.done / live.total) * 100);
  const waiting = live.status === "대기";
  return (
    <section aria-label="점검 진행 상태" className="flex flex-col gap-3 rounded-lg border bg-card shadow-xs p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <ScanStatusBadge status={live.status} />
          {/* 진행 문구만 aria-live. 3초 이상 간격으로 숫자만 바뀐다 */}
          <span aria-live="polite" data-numeric>
            {waiting ? "점검 순서를 기다리고 있습니다." : `${formatCount(live.done)} / ${formatCount(live.total)}쪽 점검 중…`}
          </span>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="outline">
              점검 취소
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>진행 중인 점검을 취소할까요?</AlertDialogTitle>
              <AlertDialogDescription>지금 취소하면 현재까지 분석된 {formatCount(live.done)}쪽의 결과만 남고 나머지 페이지는 점검하지 않습니다.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>계속 점검</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={onCancel}>
                점검 취소
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      {!waiting && <Progress value={pct} aria-label="점검 진행률" />}
      {waiting && !workerAlive && (
        <Alert variant="destructive">
          <TriangleAlert aria-hidden="true" />
          <AlertTitle>점검 작업기가 꺼져 있습니다</AlertTitle>
          <AlertDescription>작업기가 실행 중이어야 점검이 시작됩니다. 관리자에게 작업기 실행을 요청해 주세요.</AlertDescription>
        </Alert>
      )}
    </section>
  );
}

export function ScanNotice({ live }: { live: Live }) {
  if (live.status === "취소") {
    return (
      <Alert>
        <Ban aria-hidden="true" />
        <AlertTitle>점검을 취소했습니다</AlertTitle>
        <AlertDescription>취소하기 전까지 {formatCount(live.done)}쪽을 분석했습니다. 전체 결과를 보려면 다시 점검해 주세요.</AlertDescription>
      </Alert>
    );
  }
  if (live.status === "실패") {
    return (
      <Alert variant="destructive">
        <TriangleAlert aria-hidden="true" />
        <AlertTitle>점검이 중단되었습니다</AlertTitle>
        <AlertDescription>{live.error ?? "점검 중 오류가 발생했습니다. 시작 주소가 열리는지 확인한 뒤 다시 점검해 주세요."}</AlertDescription>
      </Alert>
    );
  }
  return null;
}
