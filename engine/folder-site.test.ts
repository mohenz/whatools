import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createFolderSite } from "./folder-site";

const temporaryDirectories: string[] = [];
function fixture() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "whatools-folder-"));
  temporaryDirectories.push(temp);
  const root = path.join(temp, "site");
  fs.mkdirSync(root);
  fs.writeFileSync(path.join(root, "index.html"), "<html lang=\"ko\"><title>허용 파일</title></html>");
  fs.writeFileSync(path.join(root, ".env"), "SECRET=do-not-serve");
  return { temp, root };
}

afterEach(() => {
  for (const dir of temporaryDirectories.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe("createFolderSite", () => {
  it("정적 페이지를 제공하고 비공개 확장자는 거부한다", async () => {
    const { root } = fixture();
    const site = await createFolderSite(root, "");
    try {
      const page = await fetch(site.urlFor("index.html"));
      expect(page.status).toBe(200);
      expect(await page.text()).toContain("허용 파일");
      expect((await fetch(site.urlFor(".env"))).status).toBe(404);
    } finally {
      await site.close();
    }
  });

  it("상위 경로와 허용 폴더 밖으로 향하는 심볼릭 링크를 거부한다", async () => {
    const { root, temp } = fixture();
    await expect(createFolderSite(root, "../outside")).rejects.toThrow("허용 폴더 안");

    const outside = path.join(temp, "outside.html");
    fs.writeFileSync(outside, "<title>outside</title>");
    const link = path.join(root, "linked.html");
    try {
      fs.symlinkSync(outside, link);
    } catch {
      return; // Windows에서 심볼릭 링크 권한이 없으면 경로 탈출 검증만 수행한다.
    }

    const site = await createFolderSite(root, "");
    try {
      expect((await fetch(site.urlFor("linked.html"))).status).toBe(404);
    } finally {
      await site.close();
    }
  });
});
