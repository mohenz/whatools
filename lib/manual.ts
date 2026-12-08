import type { ManualCheck } from "./types";
import type { ResultRow } from "./scan-view";

/** 사람이 확인해야 하는 항목 = 도구가 `수동확인`으로 판정한 항목 (위반이 확정된 항목은 제외) */
export function manualTargets(rows: ResultRow[]): ResultRow[] {
  return rows.filter((r) => r.verdict === "수동확인");
}

export function manualProgress(rows: ResultRow[], checks: ManualCheck[]) {
  const targets = manualTargets(rows);
  const done = new Set(checks.filter((c) => c.result !== "미확인").map((c) => c.ruleNo));
  const checked = targets.filter((t) => done.has(t.rule.no)).length;
  return { total: targets.length, checked, remaining: targets.length - checked };
}
