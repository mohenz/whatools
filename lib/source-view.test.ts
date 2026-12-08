import { describe, expect, it } from "vitest";
import { sourceWindows } from "./source-view";

describe("sourceWindows", () => {
  it("짧은 소스는 전체를 줄 번호와 함께 돌려준다", () => {
    expect(sourceWindows("a\nb\r\nc", [])).toEqual([{ line: 1, text: "a" }, { line: 2, text: "b" }, { line: 3, text: "c" }]);
  });
  it("긴 소스는 표시한 줄 앞뒤 2줄만, 겹치면 합친다", () => {
    const html = Array.from({ length: 400 }, (_, i) => `L${i + 1}`).join("\n");
    const w = sourceWindows(html, [10, 12, 300]);
    expect(w.map((x) => x.line)).toEqual([8, 9, 10, 11, 12, 13, 14, 298, 299, 300, 301, 302]);
    expect(w[0].text).toBe("L8");
  });
  it("0 이하(알 수 없는 줄)는 무시하고, 끝을 넘지 않는다", () => {
    const html = Array.from({ length: 400 }, (_, i) => `L${i + 1}`).join("\n");
    expect(sourceWindows(html, [0, -1, 400]).map((x) => x.line)).toEqual([398, 399, 400]);
  });
  it("너무 긴 줄은 자른다", () => {
    expect(sourceWindows("x".repeat(500), [])[0].text.length).toBe(401);
  });
});
