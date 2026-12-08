import { describe, expect, it } from "vitest";
import { filterByQuery, pageWindow, paginate, parsePageSize } from "./list";

describe("filterByQuery", () => {
  const items = [
    { name: "행복시청 누리집", target: "https://www.haengbok.example" },
    { name: "한마음복지관", target: "복지/소식" },
  ];
  const pick = (i: (typeof items)[number]) => [i.name, i.target];
  it("이름 또는 대상에서 대소문자 구분 없이 찾는다", () => {
    expect(filterByQuery(items, "HAENGBOK", pick)).toHaveLength(1);
    expect(filterByQuery(items, "복지", pick)).toHaveLength(1);
  });
  it("빈 검색어는 전체를 돌려준다", () => {
    expect(filterByQuery(items, "  ", pick)).toHaveLength(2);
  });
});

describe("paginate", () => {
  const rows = Array.from({ length: 120 }, (_, i) => i);
  it("기본은 20개씩 나눈다", () => {
    const p = paginate(rows, 2);
    expect([p.from, p.to, p.pages, p.slice.length]).toEqual([21, 40, 6, 20]);
  });
  it("표시 개수를 바꾸면 그 크기로 나눈다", () => {
    expect(paginate(rows, 2, 100).slice.length).toBe(20);
    expect(paginate(rows, 1, 40).pages).toBe(3);
  });
  it("전체는 한 쪽에 모두 담는다", () => {
    const p = paginate(rows, 5, "all");
    expect([p.page, p.pages, p.slice.length, p.from, p.to]).toEqual([1, 1, 120, 1, 120]);
    expect(paginate([], 1, "all").pages).toBe(1);
  });
  it("범위를 벗어난 쪽은 가까운 쪽으로 맞춘다", () => {
    expect(paginate(rows, 99).page).toBe(6);
    expect(paginate(rows, 0).page).toBe(1);
    expect(paginate(rows, Number.NaN).page).toBe(1);
  });
  it("빈 목록은 0 - 0", () => {
    const p = paginate([], 1);
    expect([p.from, p.to, p.total, p.pages]).toEqual([0, 0, 0, 1]);
  });
});

describe("parsePageSize", () => {
  it("허용한 값만 받고 나머지는 기본 20", () => {
    expect([parsePageSize("40"), parsePageSize("all"), parsePageSize(100)]).toEqual([40, "all", 100]);
    for (const bad of ["7", "-1", "abc", undefined, "", "0", "20abc"]) expect(parsePageSize(bad)).toBe(20);
  });
});

describe("pageWindow", () => {
  it("쪽이 적으면 모두", () => expect(pageWindow(1, 3)).toEqual([1, 2, 3]));
  it("최대 10개, 현재 쪽을 가운데 근처에", () => {
    expect(pageWindow(1, 30)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(pageWindow(15, 30)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(pageWindow(30, 30)).toEqual([21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
  });
});
