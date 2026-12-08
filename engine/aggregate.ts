import { RULES } from "@/lib/kwcag";
import type { Finding, RuleResult } from "@/lib/types";

export type PageOutcome = "fail" | "manual" | "pass" | "na";

export interface PageAnalysis {
  pageId: string;
  title: string;
  findings: Finding[];
  outcomes: Record<string, PageOutcome>; // 구현한 항목만
}

/** 한 페이지에서 한 항목의 결과: 위반이 있으면 fail, 수동확인만 있으면 manual, 해당 요소가 있고 발견 없으면 pass, 해당 요소가 없으면 na */
export function outcomeOf(findings: Pick<Finding, "verdict">[], applicable: boolean): PageOutcome {
  if (findings.some((f) => f.verdict === "위반")) return "fail";
  if (findings.some((f) => f.verdict === "수동확인")) return "manual";
  return applicable ? "pass" : "na";
}

/** 점검 전체 집계. 반자동·수동 항목은 위반이 없더라도 페이지 단위 준수로 확정하지 않는다. */
export function aggregate(pages: PageAnalysis[], implemented: ReadonlySet<string>): RuleResult[] {
  return RULES.map((rule) => {
    if (pages.length === 0) return { ruleNo: rule.no, fail: 0, manual: 0, pass: 0 };
    if (!implemented.has(rule.no)) return { ruleNo: rule.no, fail: 0, manual: pages.length, pass: 0 };
    let fail = 0;
    let manual = 0;
    let pass = 0;
    for (const p of pages) {
      const o = p.outcomes[rule.no];
      if (o === "fail") fail += 1;
      else if (o === "manual" || (o === "pass" && rule.mode !== "자동")) manual += 1;
      else if (o === "pass") pass += 1;
    }
    return { ruleNo: rule.no, fail, manual, pass };
  });
}

/** 6.4.2: 같은 제목을 쓰는 페이지가 둘 이상이면 모두 위반(제목은 서로 달라야 한다) */
export function duplicateTitles(pages: { pageId: string; title: string }[]): Map<string, number> {
  const groups = new Map<string, string[]>();
  for (const p of pages) {
    const t = p.title.trim();
    if (!t) continue;
    groups.set(t, [...(groups.get(t) ?? []), p.pageId]);
  }
  const dup = new Map<string, number>();
  for (const ids of groups.values()) if (ids.length > 1) for (const id of ids) dup.set(id, ids.length);
  return dup;
}
