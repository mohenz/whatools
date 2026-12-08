import { PRINCIPLES, RULES } from "./kwcag";
import type { Rule, RuleResult, Verdict } from "./types";
import { itemVerdict } from "./verdict";

export interface ResultRow {
  rule: Rule;
  result: RuleResult;
  verdict: Verdict;
}

export interface ResultGroup {
  principle: (typeof PRINCIPLES)[number];
  rows: ResultRow[]; // 필터가 적용된 행
  total: number; // 필터 전 항목 수
  counts: Record<Verdict, number>; // 필터 전 판정 집계
}

export type VerdictFilter = "전체" | Verdict;
export const FILTERS: VerdictFilter[] = ["전체", "위반", "수동확인", "준수", "해당없음"];

export function isVerdictFilter(value: string | undefined): value is VerdictFilter {
  return !!value && (FILTERS as string[]).includes(value);
}

export function buildRows(results: RuleResult[]): ResultRow[] {
  const byNo = new Map(results.map((r) => [r.ruleNo, r]));
  return RULES.map((rule) => {
    const result = byNo.get(rule.no) ?? { ruleNo: rule.no, fail: 0, manual: 0, pass: 0 };
    return { rule, result, verdict: itemVerdict(result) };
  });
}

/** 원칙별로 묶고, 필터에 맞는 행만 남긴다. 판정 집계는 필터와 관계없이 전체 기준이다. */
export function groupRows(rows: ResultRow[], filter: VerdictFilter): ResultGroup[] {
  return PRINCIPLES.map((principle) => {
    const own = rows.filter((r) => r.rule.principle === principle.no);
    const counts: Record<Verdict, number> = { 준수: 0, 위반: 0, 수동확인: 0, 해당없음: 0 };
    for (const r of own) counts[r.verdict] += 1;
    return { principle, total: own.length, counts, rows: filter === "전체" ? own : own.filter((r) => r.verdict === filter) };
  });
}

export function filterCounts(rows: ResultRow[]): Record<VerdictFilter, number> {
  const counts: Record<VerdictFilter, number> = { 전체: rows.length, 준수: 0, 위반: 0, 수동확인: 0, 해당없음: 0 };
  for (const r of rows) counts[r.verdict] += 1;
  return counts;
}
