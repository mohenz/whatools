import { describe, expect, it } from "vitest";
import { SCANS } from "@/lib/fixtures/sample-scans";
import { MANUAL_SEED } from "@/lib/fixtures/sample-scans";
import { manualProgress } from "./manual";
import { buildRows, filterCounts, groupRows, isVerdictFilter } from "./scan-view";

const rows = buildRows(SCANS.find((s) => s.id === "s-20261208")!.results);

describe("buildRows / groupRows", () => {
  it("33개 행을 만든다", () => expect(rows).toHaveLength(33));

  it("원칙별 묶음은 5~8장 순서이고 항목 수는 9·15·7·2", () => {
    const groups = groupRows(rows, "전체");
    expect(groups.map((g) => g.principle.no)).toEqual([5, 6, 7, 8]);
    expect(groups.map((g) => g.rows.length)).toEqual([9, 15, 7, 2]);
  });

  it("필터는 행만 줄이고 묶음의 집계는 전체 기준을 유지한다", () => {
    const groups = groupRows(rows, "위반");
    expect(groups.flatMap((g) => g.rows).every((r) => r.verdict === "위반")).toBe(true);
    expect(groups.flatMap((g) => g.rows)).toHaveLength(7);
    expect(groups[0].total).toBe(9);
    expect(groups[0].counts.위반).toBe(3);
  });

  it("판정별 개수 합은 33", () => {
    const c = filterCounts(rows);
    expect(c).toEqual({ 전체: 33, 위반: 7, 수동확인: 9, 준수: 13, 해당없음: 4 });
  });

  it("알 수 없는 필터 값은 거부한다", () => {
    expect(isVerdictFilter("위반")).toBe(true);
    expect(isVerdictFilter("없는값")).toBe(false);
    expect(isVerdictFilter(undefined)).toBe(false);
  });
});

describe("manualProgress", () => {
  it("수동확인 항목 9개 중 이미 확인한 4개를 뺀 5개가 남는다", () => {
    expect(manualProgress(rows, MANUAL_SEED)).toEqual({ total: 9, checked: 4, remaining: 5 });
  });
  it("미확인으로 저장된 항목은 확인으로 세지 않는다", () => {
    const p = manualProgress(rows, [{ ruleNo: "5.3.3", result: "미확인", memo: "" }]);
    expect(p.checked).toBe(0);
  });
});
