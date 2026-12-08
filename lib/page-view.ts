import { RULES } from "./kwcag";
import type { Finding, Rule, Verdict } from "./types";

export interface PageRow {
  rule: Rule;
  verdict: Verdict;
  fail: number;
  manual: number;
}

// ponytail: 목업에는 페이지별 판정이 없어 발견 목록에서 계산한다. 발견이 없는 항목은
// 자동·반자동이면 준수, 순수 수동 항목은 도구가 판단할 수 없으므로 해당없음(절대 준수로 두지 않는다).
export function pageRows(findings: Pick<Finding, "ruleNo" | "verdict">[]): PageRow[] {
  return RULES.map((rule) => {
    const own = findings.filter((f) => f.ruleNo === rule.no);
    const fail = own.filter((f) => f.verdict === "위반").length;
    const manual = own.filter((f) => f.verdict === "수동확인").length;
    const verdict: Verdict = fail > 0 ? "위반" : manual > 0 ? "수동확인" : rule.mode === "수동" ? "해당없음" : "준수";
    return { rule, verdict, fail, manual };
  });
}

const PRIORITY: Record<Verdict, number> = { 위반: 0, 수동확인: 1, 준수: 2, 해당없음: 3 };

/** 위반·수동확인을 먼저. 같은 판정끼리는 지침서 번호 순서를 유지한다 */
export function sortByPriority(rows: PageRow[]): PageRow[] {
  return [...rows].sort((a, b) => PRIORITY[a.verdict] - PRIORITY[b.verdict] || RULES.indexOf(a.rule) - RULES.indexOf(b.rule));
}
