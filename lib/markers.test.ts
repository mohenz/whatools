import { describe, expect, it } from "vitest";
import { boxToMarker } from "./markers";

const shot = { w: 1280, h: 1000 };

describe("boxToMarker", () => {
  it("픽셀 상자를 % 좌표로 바꾼다", () => {
    expect(boxToMarker(1, "로고", { x: 128, y: 100, w: 640, h: 50 }, shot)).toEqual({ n: 1, label: "로고", x: 10, y: 10, w: 50, h: 5 });
  });
  it("스크린샷 아래쪽 밖(잘린 부분)이면 null", () => {
    expect(boxToMarker(1, "a", { x: 0, y: 1000, w: 10, h: 10 }, shot)).toBeNull();
    expect(boxToMarker(1, "a", { x: 0, y: 5000, w: 10, h: 10 }, shot)).toBeNull();
  });
  it("경계에 걸치면 안쪽으로 자른다", () => {
    const m = boxToMarker(1, "a", { x: 1200, y: 950, w: 200, h: 200 }, shot)!;
    expect(m.x + m.w).toBeLessThanOrEqual(100);
    expect(m.y + m.h).toBeLessThanOrEqual(100);
  });
  it("크기가 없거나 정보가 없으면 null, 아주 작은 상자도 보이게 최소 크기", () => {
    expect(boxToMarker(1, "a", { x: 0, y: 0, w: 0, h: 10 }, shot)).toBeNull();
    expect(boxToMarker(1, "a", undefined, shot)).toBeNull();
    expect(boxToMarker(1, "a", { x: 0, y: 0, w: 5, h: 5 }, undefined)).toBeNull();
    expect(boxToMarker(1, "a", { x: 10, y: 10, w: 1, h: 1 }, shot)!.w).toBeGreaterThanOrEqual(0.5);
  });
});
