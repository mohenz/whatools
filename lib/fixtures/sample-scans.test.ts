import { describe, expect, it } from "vitest";
import { RULES } from "@/lib/kwcag";
import { itemVerdict, summarize } from "@/lib/verdict";
import { SCANS } from "./sample-scans";

const latest = SCANS.find((s) => s.id === "s-20261208")!;

describe("목업 점검 결과의 일관성", () => {
  it("모든 점검 결과는 33개 항목을 한 번씩 담는다", () => {
    for (const scan of SCANS.filter((s) => s.results.length > 0)) {
      expect(scan.results.map((r) => r.ruleNo)).toEqual(RULES.map((r) => r.no));
    }
  });

  it("순수 수동 항목은 도구가 준수로 판정하지 않는다(수동확인 또는 해당없음)", () => {
    for (const rule of RULES.filter((r) => r.mode === "수동")) {
      const result = latest.results.find((r) => r.ruleNo === rule.no)!;
      expect(["수동확인", "해당없음"]).toContain(itemVerdict(result));
    }
  });

  it("최신 점검 요약: 위반 7 · 수동확인 9 · 해당없음 4 · 준수 13, 준수율 65%", () => {
    const s = summarize(latest.results);
    expect(s.counts).toEqual({ 위반: 7, 수동확인: 9, 해당없음: 4, 준수: 13 });
    expect(s.rate).toBe(65);
  });

  it("점검 이력의 준수율은 최신으로 갈수록 오른다", () => {
    const rates = ["s-20261124", "s-20261201", "s-20261208"].map((id) => summarize(SCANS.find((s) => s.id === id)!.results).rate!);
    expect(rates[0]).toBeLessThan(rates[1]);
    expect(rates[1]).toBeLessThan(rates[2]);
  });
});
