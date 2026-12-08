import { CURRENT_USER } from "@/lib/mock/session";
import { DEFAULT_VALUES, type ProjectFormValues } from "@/lib/project-form";

export const json = (body: unknown, status = 200) => Response.json(body, { status });

/** 다른 출처(웹 페이지)가 보낸 변경 요청을 거부한다. 이 서비스는 같은 출처의 화면에서만 변경 API를 부른다. */
export function crossOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false; // 같은 출처 요청이나 서버 간 호출은 Origin이 없을 수 있다
  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
}

// ponytail: 실제 로그인·권한(설계 v0.2 4장 sessions)이 연결되기 전까지 고정 사용자를 쓴다.
export const isAdmin = () => CURRENT_USER.role === "관리자";

export async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  const text = await request.text();
  if (text.length > 100_000) return null; // 과도하게 큰 본문 거부
  try {
    const body = JSON.parse(text);
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const str = (v: unknown, fallback = "", max = 2000) => (typeof v === "string" ? v.slice(0, max) : fallback);
const strList = (v: unknown, fallback: string[]) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 2000)).slice(0, 50) : fallback);
const num = (v: unknown, fallback: string) => (typeof v === "number" || typeof v === "string" ? String(v).slice(0, 10) : fallback);

/** 요청 본문에서 알려진 필드만 골라 올바른 타입으로 만든다. 나머지는 버린다. */
export function parseProjectValues(body: Record<string, unknown>): ProjectFormValues {
  const d = DEFAULT_VALUES;
  return {
    name: str(body.name, d.name, 200),
    targetType: body.targetType === "폴더" ? "폴더" : "주소",
    startUrls: strList(body.startUrls, d.startUrls),
    rootId: str(body.rootId, d.rootId, 50),
    subPath: str(body.subPath, d.subPath, 500),
    entryFiles: strList(body.entryFiles, d.entryFiles),
    fileExts: str(body.fileExts, d.fileExts, 200),
    startMode: body.startMode === "all" ? "all" : "links",
    maxDepth: num(body.maxDepth, d.maxDepth),
    maxPages: num(body.maxPages, d.maxPages),
    waitSeconds: num(body.waitSeconds, d.waitSeconds),
    sameBoardPages: num(body.sameBoardPages, d.sameBoardPages),
    excludePatterns: str(body.excludePatterns, d.excludePatterns, 5000),
    excludeIncludeSub: body.excludeIncludeSub !== false,
    priorityUrls: str(body.priorityUrls, d.priorityUrls, 5000),
    consent: body.consent === true,
  };
}
