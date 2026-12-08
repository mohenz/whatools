import { describe, expect, it } from "vitest";
import { FINDINGS } from "@/lib/fixtures/sample-scans";
import { pageRows, sortByPriority } from "./page-view";

const p1 = FINDINGS.filter((f) => f.pageId === "pg-1");

describe("pageRows", () => {
  const rows = pageRows(p1);
  it("33개 항목을 모두 담는다", () => expect(rows).toHaveLength(33));
  it("발견이 있는 항목은 위반 > 수동확인 순으로 판정한다", () => {
    expect(rows.find((r) => r.rule.no === "5.1.1")).toMatchObject({ verdict: "위반", fail: 1, manual: 1 });
    expect(rows.find((r) => r.rule.no === "5.3.1")).toMatchObject({ verdict: "수동확인" });
  });
  it("발견 없는 순수 수동 항목은 준수가 아니라 해당없음", () => {
    expect(rows.find((r) => r.rule.no === "7.3.1")!.verdict).toBe("해당없음");
    expect(rows.find((r) => r.rule.no === "6.4.2")!.verdict).toBe("준수");
  });
});

describe("sortByPriority", () => {
  it("위반·수동확인이 앞에 오고 같은 판정끼리는 번호 순", () => {
    const sorted = sortByPriority(pageRows(p1));
    const verdicts = sorted.map((r) => r.verdict);
    expect(verdicts.indexOf("준수")).toBeGreaterThan(verdicts.lastIndexOf("수동확인"));
    const fails = sorted.filter((r) => r.verdict === "위반").map((r) => r.rule.no);
    expect(fails).toEqual([...fails].sort());
  });
});
