import { describe, expect, it } from "vitest";
import { validateFolderPath, validateHost, validateNewUser } from "./settings";

describe("validateHost", () => {
  it.each(["localhost:3060", "intranet.example", "192.168.0.14:8080"])("%s 허용", (v) => expect(validateHost(v)).toBeNull());
  it.each(["", "http://localhost:3060", "localhost:3060/path", "a b", "localhost:99999"])("%j 거부", (v) => expect(validateHost(v)).not.toBeNull());
});

describe("validateFolderPath (허용 폴더 등록 거부 규칙)", () => {
  it("일반 폴더는 허용", () => {
    expect(validateFolderPath("D:\\sites\\welfare-out")).toBeNull();
  });
  it.each([
    ["D:\\", "드라이브 전체"],
    ["C:", "드라이브 전체"],
    ["C:\\Windows", "시스템 폴더"],
    ["C:\\Windows\\System32", "시스템 폴더"],
    ["C:\\Program Files\\x", "시스템 폴더"],
    ["C:\\Users", "사용자 홈 전체"],
    ["D:\\sites\\..\\secret", "상위 경로"],
    ["D:/sites/x", "슬래시"],
    ["\\\\server\\share", "UNC"],
    ["sites\\welfare-out", "상대 경로"],
    ["", "빈 값"],
  ])("%j 거부 (%s)", (v) => expect(validateFolderPath(v)).not.toBeNull());
});

describe("validateNewUser", () => {
  it("올바른 입력은 오류가 없다", () => expect(validateNewUser({ loginId: "leeseoyeon", password: "temporary-pass-1" })).toEqual({}));
  it("아이디와 비밀번호 규칙을 지킨다", () => {
    expect(validateNewUser({ loginId: "Lee", password: "short" })).toEqual({ loginId: expect.any(String), password: expect.any(String) });
  });
});
