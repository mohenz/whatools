"use client";

import { useEffect, useRef, useState } from "react";
import { manualProgress } from "@/lib/manual";
import type { ResultRow } from "@/lib/scan-view";
import type { ManualCheck } from "@/lib/types";

export type SaveStatus = "idle" | "saving" | "saved" | "error";
type ResultValue = ManualCheck["result"];

export function useManualCheck(scanId: string, rows: ResultRow[], seed: ManualCheck[]) {
  const [checks, setChecks] = useState<Record<string, ManualCheck>>(() => Object.fromEntries(seed.map((c) => [c.ruleNo, c])));
  const [status, setStatus] = useState<Record<string, SaveStatus>>({});
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  // 선택은 바로, 메모는 입력이 멈춘 뒤(0.5초) 서버에 저장한다. 별도 저장 버튼은 없다.
  function persist(ruleNo: string, next: Record<string, ManualCheck>) {
    setStatus((s) => ({ ...s, [ruleNo]: "saving" }));
    clearTimeout(timers.current[ruleNo]);
    timers.current[ruleNo] = setTimeout(async () => {
      const c = next[ruleNo];
      try {
        const res = await fetch(`/api/scans/${scanId}/manual/${ruleNo}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ result: c.result, memo: c.memo }),
        });
        setStatus((s) => ({ ...s, [ruleNo]: res.ok ? "saved" : "error" }));
      } catch {
        setStatus((s) => ({ ...s, [ruleNo]: "error" }));
      }
    }, 500);
  }

  const get = (ruleNo: string): ManualCheck => checks[ruleNo] ?? { ruleNo, result: "미확인", memo: "" };

  function update(ruleNo: string, patch: Partial<Pick<ManualCheck, "result" | "memo">>) {
    const next = { ...checks, [ruleNo]: { ...get(ruleNo), ...patch } };
    setChecks(next);
    persist(ruleNo, next); // 선택·입력하면 자동 저장(별도 저장 버튼 없음)
  }

  return {
    get,
    setResult: (ruleNo: string, result: ResultValue) => update(ruleNo, { result }),
    setMemo: (ruleNo: string, memo: string) => update(ruleNo, { memo }),
    retry: (ruleNo: string) => persist(ruleNo, checks),
    status: (ruleNo: string): SaveStatus => status[ruleNo] ?? "idle",
    progress: manualProgress(rows, Object.values(checks)),
  };
}
