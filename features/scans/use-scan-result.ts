"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FILTERS, type VerdictFilter } from "@/lib/scan-view";
import type { Scan, ScanStatus } from "@/lib/types";

export interface Live {
  status: ScanStatus;
  done: number;
  total: number;
  error?: string | null;
}

const RUNNING: ScanStatus[] = ["수집 중", "분석 중"];
export const isRunning = (s: ScanStatus) => RUNNING.includes(s);
const isActive = (s: ScanStatus) => isRunning(s) || s === "대기";

// 진행 상태는 3초마다 서버에서 읽는다. 갱신은 숫자·문구 변경만(KWCAG 6.2.2·6.3.1: 잦은 변화·깜빡임 금지)
const POLL_MS = 3000;

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string };
    return body.message ?? fallback;
  } catch {
    return fallback;
  }
}

export function useScanResult(scan: Scan | undefined, projectId: string, initialFilter: VerdictFilter) {
  const router = useRouter();
  const [filter, setFilterState] = useState<VerdictFilter>(initialFilter);
  const [live, setLive] = useState<Live | null>(scan ? { status: scan.status, done: scan.donePages, total: scan.totalPages, error: scan.error } : null);
  const [workerAlive, setWorkerAlive] = useState(true);
  const [starting, setStarting] = useState(false);
  const scanId = scan?.id;

  // Bloom 10.4: 필터는 URL과 동기화(화면 이동 없이 주소만 갱신)
  function setFilter(next: string) {
    if (!(FILTERS as string[]).includes(next)) return; // 같은 항목을 다시 눌러 해제되면 전체 유지
    setFilterState(next as VerdictFilter);
    const params = new URLSearchParams(window.location.search);
    if (next === "전체") params.delete("judge");
    else params.set("judge", next);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }

  // 진행 중이거나 대기 중이면 서버 상태를 읽는다. 끝나면 결과를 새로 불러온다.
  const active = live ? isActive(live.status) : false;
  const finished = useRef(false);
  useEffect(() => {
    if (!scanId || !active) return;
    finished.current = false;
    const id = setInterval(async () => {
      try {
        const res = await fetch(`/api/scans/${scanId}`, { cache: "no-store" });
        if (!res.ok) return;
        const s = (await res.json()) as { status: ScanStatus; donePages: number; totalPages: number; error: string | null; workerAlive: boolean };
        setWorkerAlive(s.workerAlive);
        setLive({ status: s.status, done: s.donePages, total: s.totalPages, error: s.error });
        if (!isActive(s.status) && !finished.current) {
          finished.current = true;
          if (s.status === "완료") toast.success("점검을 마쳤습니다.");
          router.refresh(); // 저장된 결과를 다시 불러온다
        }
      } catch {
        /* 일시적인 연결 오류는 다음 주기에 다시 시도한다 */
      }
    }, POLL_MS);
    return () => clearInterval(id);
  }, [scanId, active, router]);

  async function start() {
    if (starting) return; // Bloom 10.1: 중복 실행 방지
    setStarting(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/scans`, { method: "POST" });
      if (!res.ok) {
        toast.error(await readError(res, "점검을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요."));
        return;
      }
      const { scanId: next } = (await res.json()) as { scanId: string };
      toast.success("점검을 시작했습니다.");
      router.push(`/scans/${next}`);
    } catch {
      toast.error("점검을 시작하지 못했습니다. 연결을 확인해 주세요.");
    } finally {
      setStarting(false);
    }
  }

  async function cancel() {
    if (!scanId) return;
    const res = await fetch(`/api/scans/${scanId}/cancel`, { method: "POST" });
    if (!res.ok) {
      toast.error(await readError(res, "점검을 취소하지 못했습니다."));
      return;
    }
    toast("점검 취소를 요청했습니다. 현재 페이지를 마치면 멈춥니다.");
  }

  return { filter, setFilter, live, workerAlive, starting, start, cancel };
}
