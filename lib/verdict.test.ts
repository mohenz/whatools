import { describe, expect, it } from "vitest";
import { itemVerdict, summarize } from "./verdict";

describe("itemVerdict", () => {
  it("한 페이지라도 위반이면 위반", () => {
    expect(itemVerdict({ fail: 1, manual: 3, pass: 20 })).toBe("위반");
  });
  it("위반 없이 수동확인이 있으면 수동확인", () => {
    expect(itemVerdict({ fail: 0, manual: 1, pass: 30 })).toBe("수동확인");
  });
  it("확인한 페이지가 하나도 없으면 해당없음", () => {
    expect(itemVerdict({ fail: 0, manual: 0, pass: 0 })).toBe("해당없음");
  });
  it("위반·수동확인 없이 준수 페이지만 있으면 준수", () => {
    expect(itemVerdict({ fail: 0, manual: 0, pass: 31 })).toBe("준수");
  });
});

describe("summarize", () => {
  it("준수율은 준수 /(준수 + 위반)이고 수동확인·해당없음은 분모에서 뺀다", () => {
    const s = summarize([
      { ruleNo: "a", fail: 0, manual: 0, pass: 31 },
      { ruleNo: "b", fail: 0, manual: 0, pass: 31 },
      { ruleNo: "c", fail: 0, manual: 0, pass: 31 },
      { ruleNo: "d", fail: 2, manual: 0, pass: 29 },
      { ruleNo: "e", fail: 0, manual: 4, pass: 0 },
      { ruleNo: "f", fail: 0, manual: 0, pass: 0 },
    ]);
    expect(s.counts).toEqual({ 준수: 3, 위반: 1, 수동확인: 1, 해당없음: 1 });
    expect(s.judged).toBe(4);
    expect(s.rate).toBe(75);
  });

  it("판정 항목이 없으면 준수율은 null", () => {
    expect(summarize([{ ruleNo: "a", fail: 0, manual: 2, pass: 0 }]).rate).toBeNull();
    expect(summarize([]).rate).toBeNull();
  });
});
