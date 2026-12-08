import dns from "node:dns/promises";
import net from "node:net";

/** 점검 엔진이 열 수 없는 주소. 사용자에게 그대로 보여 줄 한국어 문구를 담는다. */
export class GuardError extends Error {}

/** 사설망·루프백·링크로컬·예약 대역인지(IPv4·IPv6). 서버 쪽 요청 위조(SSRF) 방지의 기준이다(설계 v0.2 6장). */
export function isPrivateIp(ip: string): boolean {
  const v = net.isIP(ip);
  if (v === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 192 && b === 0) || a >= 224
    );
  }
  if (v === 6) {
    const x = ip.toLowerCase();
    if (x === "::1" || x === "::") return true;
    if (x.startsWith("::ffff:")) return isPrivateIp(x.slice(7)); // IPv4 매핑
    return /^f[cd]/.test(x) || /^fe[89ab]/.test(x) || x.startsWith("ff"); // fc00::/7, fe80::/10, 멀티캐스트
  }
  return false;
}

const BLOCKED_MESSAGE = "이 주소는 점검할 수 없습니다. 내부망 주소는 관리자에게 허용을 요청해 주세요.";

/**
 * 열어도 되는 주소인지 검사한다. 관리자가 허용한 호스트(`호스트:포트`)는 사설망이어도 통과한다.
 * 그 밖에는 이름을 실제 IP로 풀어서 **하나라도** 사설 대역이면 막는다(DNS 리바인딩·내부 이름 우회 방지).
 */
export async function assertAllowedUrl(
  raw: string,
  allowedHosts: string[],
  resolver: (host: string) => Promise<string[]> = async (h) => (await dns.lookup(h, { all: true })).map((r) => r.address),
): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new GuardError("주소 형식이 올바르지 않습니다.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new GuardError("http 또는 https 주소만 점검할 수 있습니다.");
  if (url.username || url.password) throw new GuardError("주소에 계정 정보를 넣을 수 없습니다.");
  if (allowedHosts.includes(url.host)) return url;
  // 공개 주소는 https만(내부망 허용 호스트에 한해 http 허용)
  if (url.protocol === "http:") throw new GuardError("공개 주소는 https로 시작해야 합니다. 내부망 주소는 관리자에게 허용을 요청해 주세요.");

  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new GuardError(BLOCKED_MESSAGE);
    return url;
  }
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) throw new GuardError(BLOCKED_MESSAGE);
  let addrs: string[];
  try {
    addrs = await resolver(host);
  } catch {
    throw new GuardError("주소를 찾을 수 없습니다. 주소를 다시 확인해 주세요.");
  }
  if (addrs.length === 0 || addrs.some(isPrivateIp)) throw new GuardError(BLOCKED_MESSAGE);
  return url;
}

/**
 * 브라우저가 여는 **모든 요청**(페이지·이미지·스크립트·리다이렉트)에 쓰는 검사. 사설망이면 막는다.
 * 페이지 주소 검사(assertAllowedUrl)와 달리 공개 주소의 http 하위 자원은 허용한다. 결과는 호스트별로 캐시한다.
 */
export async function isRequestAllowed(
  raw: string,
  allowedHosts: string[],
  resolver: (host: string) => Promise<string[]> = async (h) => (await dns.lookup(h, { all: true })).map((r) => r.address),
  cache: Map<string, boolean> = new Map(),
): Promise<boolean> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol === "data:" || url.protocol === "blob:" || url.protocol === "about:") return true; // 네트워크를 쓰지 않는다
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (allowedHosts.includes(url.host)) return true;
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const cached = cache.get(host);
  if (cached !== undefined) return cached;
  let ok: boolean;
  if (net.isIP(host)) ok = !isPrivateIp(host);
  else if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) ok = false;
  else {
    try {
      const addrs = await resolver(host);
      ok = addrs.length > 0 && !addrs.some(isPrivateIp);
    } catch {
      ok = false;
    }
  }
  cache.set(host, ok);
  return ok;
}
