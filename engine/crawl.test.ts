import { describe, expect, it } from "vitest";
import { boardKey, isExcluded, looksNonHtml, normalizeLink, splitLines } from "./crawl";

const origin = "http://192.168.0.2:8080";
const base = `${origin}/pages/movies.html`;

describe("normalizeLink", () => {
  it("상대 주소를 절대 주소로 바꾸고 #조각을 없앤다", () => {
    expect(normalizeLink("../index.html#top", base, origin)).toBe(`${origin}/index.html`);
    expect(normalizeLink("gallery.html", base, origin)).toBe(`${origin}/pages/gallery.html`);
  });
  it("다른 출처·mailto·javascript·data는 따라가지 않는다", () => {
    for (const h of ["https://other.example/", "mailto:a@b.c", "javascript:void(0)", "tel:010", "data:text/html,x", "", "  "]) {
      expect(normalizeLink(h, base, origin)).toBeNull();
    }
  });
});

describe("looksNonHtml", () => {
  it("문서·이미지·파일 주소는 HTML이 아니라고 본다", () => {
    for (const p of ["/a.pdf", "/img/x.PNG", "/f.zip", "/s.css", "/s.js"]) expect(looksNonHtml(origin + p)).toBe(true);
    for (const p of ["/a.html", "/a/", "/a", "/a.asp"]) expect(looksNonHtml(origin + p)).toBe(false);
  });
});

describe("isExcluded", () => {
  it("/로 시작하는 규칙은 경로 기준, 하위 포함 여부를 따른다", () => {
    expect(isExcluded(`${origin}/archive/2021.html`, ["/archive/"], true)).toBe(true);
    expect(isExcluded(`${origin}/archive/2021.html`, ["/archive/"], false)).toBe(false);
    expect(isExcluded(`${origin}/archive`, ["/archive"], false)).toBe(true);
    expect(isExcluded(`${origin}/news/1`, ["/archive/"], true)).toBe(false);
  });
  it("그 밖의 규칙은 주소에 들어 있는 글자", () => {
    expect(isExcluded(`${origin}/a?print=1`, ["print=1"], true)).toBe(true);
  });
  it("빈 규칙은 무시", () => expect(isExcluded(`${origin}/a`, ["", "  "], true)).toBe(false));
});

describe("boardKey", () => {
  it("숫자 경로·쿼리 값만 다른 주소는 같은 묶음", () => {
    expect(boardKey(`${origin}/notice/482`)).toBe(boardKey(`${origin}/notice/9`));
    expect(boardKey(`${origin}/view?id=1`)).toBe(boardKey(`${origin}/view?id=2`));
  });
  it("모양이 다르면 다른 묶음", () => {
    expect(boardKey(`${origin}/notice/482`)).not.toBe(boardKey(`${origin}/faq/482`));
    expect(boardKey(`${origin}/view?id=1`)).not.toBe(boardKey(`${origin}/view?no=1`));
  });
});

describe("splitLines", () => {
  it("빈 줄과 앞뒤 공백을 지운다", () => expect(splitLines(" a \r\n\r\n b\n")).toEqual(["a", "b"]));
});
