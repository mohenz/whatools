import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_VALUES } from "@/lib/project-form";
import * as store from "./store";

let dir: string;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "whatools-store-"));
  process.env.WHATOOLS_DATA = dir;
});
afterEach(() => {
  delete process.env.WHATOOLS_DATA;
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("저장소", () => {
  it("프로젝트를 저장하고 다시 읽는다. 파일이 없으면 빈 목록", () => {
    expect(store.readProjects()).toEqual([]);
    store.writeProjects([{ id: "p-1", values: { ...DEFAULT_VALUES, name: "시험" }, createdAt: "2026-12-08T00:00:00Z" }]);
    expect(store.readProjects()[0].values.name).toBe("시험");
  });
  it("쓰기 도중의 임시 파일이 남지 않는다", () => {
    store.writeProjects([]);
    expect(fs.readdirSync(dir).some((n) => n.endsWith(".tmp"))).toBe(false);
  });
  it("대기열은 오래된 것부터 한 번만 가져간다", () => {
    store.enqueue("s-20261208000002-bbbb");
    store.enqueue("s-20261208000001-aaaa");
    expect(store.claimNext()).toBe("s-20261208000001-aaaa");
    expect(store.claimNext()).toBe("s-20261208000002-bbbb");
    expect(store.claimNext()).toBeUndefined();
  });
  it("취소 표시", () => {
    expect(store.isCancelRequested("s-1")).toBe(false);
    store.requestCancel("s-1");
    expect(store.isCancelRequested("s-1")).toBe(true);
  });
  it("경로를 조작하는 id는 읽지도 쓰지도 않는다", () => {
    for (const bad of ["../x", "..\\x", "a/b", "a\\b", "", "s-1/../../x", "%2e%2e"]) {
      expect(store.readScan(bad)).toBeUndefined();
      expect(store.readHtml(bad, "pg-1")).toBe("");
      expect(store.readShot("s-1", bad)).toBeNull();
      store.writeHtml(bad, "pg-1", "x");
      store.writeShot("s-1", bad, Buffer.from("x"));
      store.requestCancel(bad);
      expect(store.isCancelRequested(bad)).toBe(false);
    }
    expect(fs.existsSync(path.join(dir, "..", "x"))).toBe(false);
    expect(fs.existsSync(path.join(dir, "scans"))).toBe(false);
  });
  it("점검 파일을 쓰고 읽는다", () => {
    const scan = { id: "s-1", projectId: "p-1", status: "대기" as const, totalPages: 0, donePages: 0, results: [], uncollected: [] };
    store.writeScan(scan);
    store.writeHtml("s-1", "pg-1", "<p>x</p>");
    store.writeShot("s-1", "pg-1", Buffer.from("jpg"));
    expect(store.readScan("s-1")?.projectId).toBe("p-1");
    expect(store.readHtml("s-1", "pg-1")).toBe("<p>x</p>");
    expect(store.readShot("s-1", "pg-1")?.toString()).toBe("jpg");
    expect(store.listScanIds()).toEqual(["s-1"]);
    store.removeScan("s-1");
    expect(store.listScanIds()).toEqual([]);
  });
});
