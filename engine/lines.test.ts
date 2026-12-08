import { describe, expect, it } from "vitest";
import { locateLine } from "./lines";

const src = `<!doctype html>
<html lang="ko">
  <body>
    <img src='/a.png'  width=10>
    <a class="brand"
       href="index.html">홈</a>
    <input id="searchInput" type="search">
  </body>
</html>`;

describe("locateLine", () => {
  it("공백·따옴표가 달라도 소스 줄을 찾는다", () => {
    expect(locateLine(src, '<input id="searchInput" type="search">')).toBe(7);
    expect(locateLine(src, '<img src="/a.png" width="10">')).toBe(4);
  });
  it("여러 줄에 걸친 태그는 시작 줄", () => {
    expect(locateLine(src, '<a class="brand" href="index.html">홈</a>')).toBe(5);
  });
  it("id로 다시 찾는다", () => {
    expect(locateLine(src, '<input id="searchInput" class="x" data-a="1">')).toBe(7);
  });
  it("같은 class·첫 속성을 쓰는 요소가 여럿이면 엉뚱한 줄을 추측하지 않는다(0)", () => {
    const dup = `<div>
<a class="ghost-button" href="a.html">A</a>
<a class="ghost-button" href="b.html">B</a>
</div>`;
    // 소스에 없는 스크립트 생성 링크: 같은 class의 다른 요소가 있어도 줄을 정하지 않는다
    expect(locateLine(dup, '<a class="ghost-button" href="https://x.example/v" target="_blank" rel="noreferrer">')).toBe(0);
    // 전체 태그가 그대로 있으면 그 줄
    expect(locateLine(dup, '<a class="ghost-button" href="b.html">B</a>')).toBe(3);
  });
  it("소스에 없으면 0", () => {
    expect(locateLine(src, '<div class="generated-card">')).toBe(0);
    expect(locateLine("", "<a>")).toBe(0);
    expect(locateLine(src, "")).toBe(0);
  });
});
