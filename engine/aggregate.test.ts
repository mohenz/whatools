import { describe, expect, it } from "vitest";
import { RULES } from "@/lib/kwcag";
import { aggregate, duplicateTitles, outcomeOf, type PageAnalysis } from "./aggregate";
import { IMPLEMENTED, NOT_IMPLEMENTED } from "./rules";

const page = (id: string, outcomes: PageAnalysis["outcomes"]): PageAnalysis => ({ pageId: id, title: id, findings: [], outcomes });

describe("outcomeOf", () => {
  it("위반 > 수동확인 > 준수 > 해당없음", () => {
    expect(outcomeOf([{ verdict: "수동확인" }, { verdict: "위반" }], true)).toBe("fail");
    expect(outcomeOf([{ verdict: "수동확인" }], true)).toBe("manual");
    expect(outcomeOf([], true)).toBe("pass");
    expect(outcomeOf([], false)).toBe("na");
  });
});

describe("aggregate", () => {
  const pages = [page("a", { "7.1.1": "pass", "7.3.2": "fail" }), page("b", { "7.1.1": "pass", "7.3.2": "na" }), page("c", { "7.1.1": "fail", "7.3.2": "manual" })];
  const result = aggregate(pages, new Set(["7.1.1", "7.3.2"]));
  const get = (no: string) => result.find((r) => r.ruleNo === no)!;

  it("33개 항목을 모두 담는다", () => expect(result.map((r) => r.ruleNo)).toEqual(RULES.map((r) => r.no)));
  it("구현한 항목은 페이지 수를 센다(해당없음 페이지는 세지 않는다)", () => {
    expect(get("7.1.1")).toEqual({ ruleNo: "7.1.1", fail: 1, manual: 0, pass: 2 });
    expect(get("7.3.2")).toEqual({ ruleNo: "7.3.2", fail: 1, manual: 1, pass: 0 });
  });
  it("구현하지 않은 항목은 모든 페이지가 수동확인이고 절대 준수가 아니다", () => {
    for (const no of NOT_IMPLEMENTED) expect(get(no)).toMatchObject({ fail: 0, manual: 3, pass: 0 });
  });
  it("페이지가 없으면 전부 0", () => {
    expect(aggregate([], IMPLEMENTED).every((r) => r.fail + r.manual + r.pass === 0)).toBe(true);
  });
});

describe("구현 항목 목록", () => {
  it("모두 지침서 항목이다", () => {
    const all = new Set(RULES.map((r) => r.no));
    for (const no of IMPLEMENTED) expect(all.has(no)).toBe(true);
    expect(IMPLEMENTED.size + NOT_IMPLEMENTED.length).toBe(33);
  });
});

describe("duplicateTitles", () => {
  it("같은 제목의 페이지를 모두 찾는다", () => {
    const d = duplicateTitles([{ pageId: "1", title: "홈" }, { pageId: "2", title: "홈" }, { pageId: "3", title: "목록" }, { pageId: "4", title: " " }]);
    expect([...d.keys()].sort()).toEqual(["1", "2"]);
    expect(d.get("1")).toBe(2);
  });
});
