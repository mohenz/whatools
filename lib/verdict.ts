import type { RuleResult, Verdict } from "./types";

/** 한 검사항목의 판정: 위반이 한 페이지라도 있으면 위반 > 수동확인 > (확인한 페이지 없음) 해당없음 > 준수 */
export function itemVerdict(result: Pick<RuleResult, "fail" | "manual" | "pass">): Verdict {
  if (result.fail > 0) return "위반";
  if (result.manual > 0) return "수동확인";
  if (result.pass === 0) return "해당없음";
  return "준수";
}

export interface Summary {
  counts: Record<Verdict, number>;
  judged: number; // 준수 + 위반
  rate: number | null; // 준수율(%) = 준수 / (준수 + 위반). 수동확인은 분모에서 뺀다. 판정 항목이 없으면 null
}

export function summarize(results: RuleResult[]): Summary {
  const counts: Record<Verdict, number> = { 준수: 0, 위반: 0, 수동확인: 0, 해당없음: 0 };
  for (const r of results) counts[itemVerdict(r)] += 1;
  const judged = counts.준수 + counts.위반;
  return { counts, judged, rate: judged === 0 ? null : Math.round((counts.준수 / judged) * 100) };
}
