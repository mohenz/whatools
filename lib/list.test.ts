import { describe, expect, it } from "vitest";
import { filterByQuery, paginate } from "./list";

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
  it("50개씩 나눈다", () => {
    const p = paginate(rows, 2);
    expect([p.from, p.to, p.pages, p.slice.length]).toEqual([51, 100, 3, 50]);
  });
  it("범위를 벗어난 쪽은 가까운 쪽으로 맞춘다", () => {
    expect(paginate(rows, 99).page).toBe(3);
    expect(paginate(rows, 0).page).toBe(1);
    expect(paginate(rows, Number.NaN).page).toBe(1);
  });
  it("빈 목록은 0 - 0", () => {
    const p = paginate([], 1);
    expect([p.from, p.to, p.total, p.pages]).toEqual([0, 0, 0, 1]);
  });
});
