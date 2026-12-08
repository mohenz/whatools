import { describe, expect, it } from "vitest";
import { FINDINGS, PAGES } from "@/lib/fixtures/sample-scans";
import { filterFindings, findingCounts, groupByPage, type FindingView } from "./item-view";

const all: FindingView[] = FINDINGS.filter((f) => f.ruleNo === "5.1.1").map((f) => ({ ...f, pageTarget: PAGES.find((p) => p.id === f.pageId)!.target }));

describe("항목 상세 발견 목록", () => {
  it("5.1.1은 위반 2 · 수동확인 1 (3건)", () => {
    expect(findingCounts(all)).toEqual({ 전체: 3, 위반: 2, 수동확인: 1 });
  });
  it("판정 필터와 페이지 주소 검색을 함께 적용한다", () => {
    expect(filterFindings(all, "위반", "")).toHaveLength(2);
    expect(filterFindings(all, "전체", "notice")).toHaveLength(2);
    expect(filterFindings(all, "위반", "NOTICE")).toHaveLength(1);
    expect(filterFindings(all, "수동확인", "haengbok.example/$")).toHaveLength(0);
  });
  it("페이지별로 묶고 주소 순으로 정렬한다", () => {
    const groups = groupByPage(all);
    expect(groups.map((g) => g.findings.length)).toEqual([1, 2]);
    expect(groups.map((g) => g.pageTarget)).toEqual([...groups.map((g) => g.pageTarget)].sort((a, b) => a.localeCompare(b)));
  });
});
