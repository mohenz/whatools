import { describe, expect, it } from "vitest";
import { GuardError, assertAllowedUrl, isPrivateIp, isRequestAllowed } from "./guard";

describe("isPrivateIp", () => {
  it.each(["10.1.2.3", "127.0.0.1", "192.168.0.2", "172.16.0.1", "172.31.255.255", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "::1", "fe80::1", "fd12::1", "::ffff:192.168.0.1"])("%s 는 사설·예약", (ip) => {
    expect(isPrivateIp(ip)).toBe(true);
  });
  it.each(["8.8.8.8", "93.184.216.34", "172.32.0.1", "172.15.255.255", "100.63.0.1", "2606:4700:4700::1111"])("%s 는 공개", (ip) => {
    expect(isPrivateIp(ip)).toBe(false);
  });
});

describe("assertAllowedUrl", () => {
  const publicResolver = async () => ["93.184.216.34"];
  const hit = (u: string, allowed: string[] = [], r = publicResolver) => assertAllowedUrl(u, allowed, r);

  it("공개 https 주소는 통과", async () => {
    expect((await hit("https://www.haengbok.example/a")).hostname).toBe("www.haengbok.example");
  });
  it("공개 http 주소는 거부(https 필요)", async () => {
    await expect(hit("http://www.haengbok.example")).rejects.toThrow("https");
  });
  it("사설 IP·localhost는 기본 거부", async () => {
    for (const u of ["https://192.168.0.2", "https://127.0.0.1:8080", "https://[::1]/", "https://localhost:3060", "https://printer.local", "https://169.254.169.254/latest/meta-data"]) {
      await expect(hit(u)).rejects.toBeInstanceOf(GuardError);
    }
  });
  it("관리자가 허용한 호스트:포트는 사설망이어도 http로 통과", async () => {
    expect((await hit("http://192.168.0.2:8080/index.html", ["192.168.0.2:8080"])).host).toBe("192.168.0.2:8080");
  });
  it("허용은 포트까지 같아야 한다", async () => {
    await expect(hit("http://192.168.0.2:9090/", ["192.168.0.2:8080"])).rejects.toBeInstanceOf(GuardError);
  });
  it("이름이 사설 IP로 풀리면 거부(내부 이름·DNS 리바인딩 우회 방지), 하나라도 사설이면 거부", async () => {
    await expect(hit("https://intranet.example", [], async () => ["10.0.0.5"])).rejects.toBeInstanceOf(GuardError);
    await expect(hit("https://mixed.example", [], async () => ["93.184.216.34", "127.0.0.1"])).rejects.toBeInstanceOf(GuardError);
  });
  it("이름을 못 풀면 안내 문구", async () => {
    await expect(hit("https://nope.example", [], async () => { throw new Error("ENOTFOUND"); })).rejects.toThrow("찾을 수 없습니다");
  });
  it("http·https 외 프로토콜과 계정 정보는 거부", async () => {
    for (const u of ["ftp://x.example", "file:///etc/passwd", "javascript:alert(1)", "https://user:pw@x.example"]) {
      await expect(hit(u)).rejects.toBeInstanceOf(GuardError);
    }
  });
});

describe("isRequestAllowed (브라우저가 여는 모든 요청)", () => {
  const pub = async () => ["93.184.216.34"];
  it("공개 주소는 http 하위 자원도 허용", async () => {
    expect(await isRequestAllowed("http://cdn.example/x.png", [], pub)).toBe(true);
    expect(await isRequestAllowed("https://cdn.example/x.js", [], pub)).toBe(true);
  });
  it("사설망·메타데이터 주소로 가는 하위 요청·리다이렉트는 막는다", async () => {
    for (const u of ["http://169.254.169.254/latest/meta-data", "http://127.0.0.1:3070/api/projects", "http://localhost:5432/", "http://192.168.0.1/", "http://[::1]/"]) {
      expect(await isRequestAllowed(u, [], pub)).toBe(false);
    }
  });
  it("허용한 호스트만 사설망이어도 통과, 이름이 사설 IP로 풀리면 막는다", async () => {
    expect(await isRequestAllowed("http://192.168.0.2:8080/a.css", ["192.168.0.2:8080"], pub)).toBe(true);
    expect(await isRequestAllowed("http://192.168.0.2:9999/a.css", ["192.168.0.2:8080"], pub)).toBe(false);
    expect(await isRequestAllowed("https://rebind.example/", [], async () => ["10.0.0.1"])).toBe(false);
  });
  it("data:·blob: 는 통과, file:·ftp: 는 막는다", async () => {
    expect(await isRequestAllowed("data:image/png;base64,AAAA", [], pub)).toBe(true);
    expect(await isRequestAllowed("file:///etc/passwd", [], pub)).toBe(false);
    expect(await isRequestAllowed("ftp://x.example/", [], pub)).toBe(false);
  });
  it("호스트별로 결과를 캐시한다(같은 이름을 다시 풀지 않는다)", async () => {
    let calls = 0;
    const cache = new Map<string, boolean>();
    const r = async () => { calls += 1; return ["93.184.216.34"]; };
    await isRequestAllowed("https://a.example/1", [], r, cache);
    await isRequestAllowed("https://a.example/2", [], r, cache);
    expect(calls).toBe(1);
  });
});
