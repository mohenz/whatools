import { describe, expect, it } from "vitest";
import { DEFAULT_VALUES, firstErrorId, isPrivateHost, isSafeRelativePath, validateProject, type ProjectFormValues } from "./project-form";

const base: ProjectFormValues = { ...DEFAULT_VALUES, name: "행복시청 누리집", startUrls: ["https://www.haengbok.example"], consent: true };
const opts = { allowedHosts: ["localhost:3060"], hasRoots: true };

describe("isPrivateHost", () => {
  it.each(["localhost", "127.0.0.1", "10.0.0.5", "192.168.0.14", "172.16.3.1", "172.31.255.1", "169.254.169.254", "intranet.local", "::1"])("%s 는 차단", (h) => {
    expect(isPrivateHost(h)).toBe(true);
  });
  it.each(["www.haengbok.example", "8.8.8.8", "172.32.0.1", "172.15.0.1"])("%s 는 통과", (h) => {
    expect(isPrivateHost(h)).toBe(false);
  });
});

describe("isSafeRelativePath (폴더 경로 탈출 방지)", () => {
  it.each(["", "복지/소식", "index.html", "a/b/c.html"])("%j 는 허용", (v) => expect(isSafeRelativePath(v)).toBe(true));
  it.each(["../x", "a/../../b", "..\\windows", "/etc/passwd", "\\\\server\\share", "C:\\Windows", "d:/x", "%2e%2e/x", "a\\\\b"])("%j 는 거부", (v) => {
    expect(isSafeRelativePath(v)).toBe(false);
  });
});

describe("validateProject", () => {
  it("올바른 주소 프로젝트는 오류가 없다", () => {
    expect(validateProject(base, opts)).toEqual({});
  });
  it("http 주소와 형식 오류를 거부한다", () => {
    expect(validateProject({ ...base, startUrls: ["http://x.example"] }, opts)["startUrls.0"]).toContain("https://");
    expect(validateProject({ ...base, startUrls: ["haengbok"] }, opts)["startUrls.0"]).toContain("https://");
  });
  it("내부망 주소는 허용 호스트에 없으면 거부하고, 등록되어 있으면 통과한다", () => {
    expect(validateProject({ ...base, startUrls: ["https://192.168.0.14:3060"] }, opts)["startUrls.0"]).toContain("점검할 수 없습니다");
    expect(validateProject({ ...base, startUrls: ["https://localhost:3060"] }, { ...opts, allowedHosts: ["localhost:3060"] })).toEqual({});
  });
  it("허용한 내부망 호스트는 http도 통과하지만, 공개 주소의 http는 계속 거부한다", () => {
    const allowed = { allowedHosts: ["192.168.0.2:8080"], hasRoots: true };
    expect(validateProject({ ...base, startUrls: ["http://192.168.0.2:8080/index.html"] }, allowed)).toEqual({});
    expect(validateProject({ ...base, startUrls: ["http://192.168.0.2:9090/"] }, allowed)["startUrls.0"]).toBeDefined();
    expect(validateProject({ ...base, startUrls: ["http://www.haengbok.example"] }, allowed)["startUrls.0"]).toContain("https://");
  });
  it("폴더 프로젝트는 허용 폴더를 선택해야 하고 경로 탈출을 거부한다", () => {
    const folder = { ...base, targetType: "폴더" as const, rootId: "r1" };
    expect(validateProject(folder, opts)).toEqual({});
    expect(validateProject({ ...folder, rootId: "" }, opts).rootId).toContain("선택");
    expect(validateProject({ ...folder, subPath: "../.." }, opts).subPath).toContain("점검할 수 없습니다");
    expect(validateProject({ ...folder, entryFiles: ["../secret.html"] }, opts)["entryFiles.0"]).toContain("시작 파일");
    expect(validateProject(folder, { ...opts, hasRoots: false }).rootId).toContain("폴더가 없습니다");
  });
  it("옵션은 범위를 지켜야 한다", () => {
    expect(validateProject({ ...base, maxDepth: "21" }, opts).maxDepth).toContain("1~20");
    expect(validateProject({ ...base, maxPages: "0" }, opts).maxPages).toContain("1~500");
    expect(validateProject({ ...base, waitSeconds: "9" }, opts).waitSeconds).toContain("10~60");
    expect(validateProject({ ...base, sameBoardPages: "0" }, opts).sameBoardPages).toBeUndefined();
    expect(validateProject({ ...base, maxDepth: "3.5" }, opts).maxDepth).toBeDefined();
  });
  it("확인 체크박스와 이름은 필수", () => {
    const e = validateProject({ ...base, name: " ", consent: false }, opts);
    expect(e.name).toBeDefined();
    expect(e.consent).toBeDefined();
  });
});

describe("firstErrorId", () => {
  it("화면 순서대로 첫 오류를 고른다", () => {
    expect(firstErrorId({ consent: "x", maxDepth: "x", name: "x" })).toBe("name");
    expect(firstErrorId({ consent: "x", maxDepth: "x" })).toBe("maxDepth");
    expect(firstErrorId({ "startUrls.1": "x", consent: "x" })).toBe("startUrls.1");
    expect(firstErrorId({})).toBeNull();
  });
});
