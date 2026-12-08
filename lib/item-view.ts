import type { Finding } from "./types";

export type FindingView = Finding & { pageTarget: string; shot?: { w: number; h: number } };
export type FindingFilter = "전체" | "위반" | "수동확인";
export const FINDING_FILTERS: FindingFilter[] = ["전체", "위반", "수동확인"];

export const isFindingFilter = (v: string | undefined): v is FindingFilter => !!v && (FINDING_FILTERS as string[]).includes(v);

export function filterFindings(findings: FindingView[], filter: FindingFilter, query: string): FindingView[] {
  const q = query.trim().toLowerCase();
  return findings.filter((f) => (filter === "전체" || f.verdict === filter) && (!q || f.pageTarget.toLowerCase().includes(q)));
}

export interface PageGroup {
  pageId: string;
  pageTarget: string;
  findings: FindingView[];
}

/** 페이지 주소 순으로 묶는다 (의뢰서 SC-05: 페이지 주소 순 기본) */
export function groupByPage(findings: FindingView[]): PageGroup[] {
  const map = new Map<string, PageGroup>();
  for (const f of findings) {
    const g = map.get(f.pageId) ?? { pageId: f.pageId, pageTarget: f.pageTarget, findings: [] };
    g.findings.push(f);
    map.set(f.pageId, g);
  }
  return [...map.values()].sort((a, b) => a.pageTarget.localeCompare(b.pageTarget));
}

export function findingCounts(findings: FindingView[]): Record<FindingFilter, number> {
  return { 전체: findings.length, 위반: findings.filter((f) => f.verdict === "위반").length, 수동확인: findings.filter((f) => f.verdict === "수동확인").length };
}
