// 크롤 규칙(순수 함수): 어떤 주소를 점검 대상 페이지로 삼을지

const NON_HTML_EXT = /\.(?:pdf|zip|rar|7z|gz|tar|exe|msi|dmg|apk|hwp|hwpx|docx?|xlsx?|pptx?|csv|png|jpe?g|gif|webp|svg|ico|bmp|mp[34]|avi|mov|mkv|webm|wav|ogg|woff2?|ttf|otf|css|js|json|xml|txt)$/i;

/** 링크를 절대 주소로 바꾸고 `#조각`을 없앤다. 점검 대상이 될 수 없는 것(mailto·javascript·다른 출처 등)은 null */
export function normalizeLink(href: string, base: string, origin: string): string | null {
  const h = href.trim();
  if (!h || /^(?:mailto|tel|javascript|data|blob|sms):/i.test(h)) return null;
  let u: URL;
  try {
    u = new URL(h, base);
  } catch {
    return null;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (u.origin !== origin) return null; // 같은 출처만 따라간다
  u.hash = "";
  return u.toString();
}

export const looksNonHtml = (url: string) => NON_HTML_EXT.test(new URL(url).pathname);

/** 제외 주소 규칙: `/`로 시작하면 경로(하위 포함 선택), 그 밖에는 주소에 들어 있는 글자 */
export function isExcluded(url: string, patterns: string[], includeSub: boolean): boolean {
  const u = new URL(url);
  return patterns.some((raw) => {
    const p = raw.trim();
    if (!p) return false;
    if (p.startsWith("/")) return includeSub ? u.pathname === p || u.pathname.startsWith(p.endsWith("/") ? p : `${p}/`) || u.pathname.startsWith(p) : u.pathname === p;
    return url.includes(p);
  });
}

/** 같은 게시판형 페이지 묶음 키: 숫자 경로 조각과 쿼리 값을 지운 모양이 같으면 같은 묶음 */
export function boardKey(url: string): string {
  const u = new URL(url);
  const path = u.pathname.replace(/\/\d+(?=\/|$)/g, "/#");
  const keys = [...u.searchParams.keys()].sort().join("&");
  return `${u.origin}${path}?${keys}`;
}

export function splitLines(text: string): string[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}
