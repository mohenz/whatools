import { describe, expect, it } from "vitest";
import { PRINCIPLES, RULES, getRule } from "./kwcag";

describe("KWCAG 2.2 검사항목 목록", () => {
  it("33개이고 번호가 중복되지 않는다", () => {
    expect(RULES).toHaveLength(33);
    expect(new Set(RULES.map((r) => r.no)).size).toBe(33);
  });

  it("원칙별 개수는 인식 9 · 운용 15 · 이해 7 · 견고 2 (지침서 표 2~5)", () => {
    const count = (p: number) => RULES.filter((r) => r.principle === p).length;
    expect(PRINCIPLES.map((p) => count(p.no))).toEqual([9, 15, 7, 2]);
  });

  it("검사 방식은 자동 9 · 반자동 15 · 수동 9 (설계안 v0.1 4장)", () => {
    const count = (m: string) => RULES.filter((r) => r.mode === m).length;
    expect([count("자동"), count("반자동"), count("수동")]).toEqual([9, 15, 9]);
  });

  it("권고 항목은 6.1.3 하나뿐이다", () => {
    expect(RULES.filter((r) => r.advisory).map((r) => r.no)).toEqual(["6.1.3"]);
  });

  it("지침서의 항목 이름을 그대로 쓴다", () => {
    expect(getRule("5.3.2")?.name).toBe("콘텐츠의 선형구조");
    expect(getRule("5.3.3")?.name).toBe("명확한 지시사항 제공");
  });
});
