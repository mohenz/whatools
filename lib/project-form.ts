import type { TargetType } from "./types";

export interface ProjectFormValues {
  name: string;
  targetType: TargetType;
  startUrls: string[];
  rootId: string;
  subPath: string;
  entryFiles: string[];
  fileExts: string;
  startMode: "links" | "all";
  maxDepth: string;
  maxPages: string;
  waitSeconds: string;
  sameBoardPages: string;
  excludePatterns: string;
  excludeIncludeSub: boolean;
  priorityUrls: string;
  consent: boolean;
}

export type FormErrors = Record<string, string>;

export const DEFAULT_VALUES: ProjectFormValues = {
  name: "",
  targetType: "주소",
  startUrls: [""],
  rootId: "",
  subPath: "",
  entryFiles: ["index.html"],
  fileExts: "html, htm",
  startMode: "links",
  maxDepth: "3",
  maxPages: "50",
  waitSeconds: "30",
  sameBoardPages: "3",
  excludePatterns: "",
  excludeIncludeSub: true,
  priorityUrls: "",
  consent: false,
};

// 아키텍처 설계 v0.2 7장 옵션 범위
export const LIMITS = {
  maxDepth: { min: 1, max: 20, label: "수집 깊이" },
  maxPages: { min: 1, max: 500, label: "최대 페이지 수" },
  waitSeconds: { min: 10, max: 60, label: "페이지 응답 대기" },
  sameBoardPages: { min: 0, max: 10, label: "같은 게시판형 페이지 수" },
} as const;

/** 서버 쪽 요청 위조(SSRF) 방지: 사설망·루프백·링크로컬은 기본 차단(설계 6장). 화면의 검사는 안내용이고, 실제 차단은 서버가 다시 한다. */
export function isPrivateHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h === "::1") return true;
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

/** 폴더 점검의 하위 경로·시작 파일: 허용 폴더 밖으로 나가는 형태를 거부한다(설계 6장 경로 탈출). */
export function isSafeRelativePath(value: string): boolean {
  const v = value.trim();
  if (v === "") return true;
  if (/^[a-zA-Z]:/.test(v) || v.startsWith("/") || v.startsWith("\\") || v.includes("\\\\") || v.includes("%")) return false;
  return !v.split(/[\\/]/).some((part) => part === "..");
}

export function validateProject(values: ProjectFormValues, opts: { allowedHosts: string[]; hasRoots: boolean }): FormErrors {
  const e: FormErrors = {};
  if (!values.name.trim()) e.name = "프로젝트 이름을 입력해 주세요.";

  if (values.targetType === "주소") {
    values.startUrls.forEach((raw, i) => {
      const key = `startUrls.${i}`;
      const value = raw.trim();
      if (!value) {
        e[key] = "시작 주소를 입력해 주세요.";
        return;
      }
      let url: URL | null = null;
      try {
        url = new URL(value);
      } catch {
        url = null;
      }
      const allowed = !!url && opts.allowedHosts.includes(url.host);
      if (!url || (url.protocol !== "https:" && !(allowed && url.protocol === "http:"))) {
        // 공개 주소는 https만. 관리자가 허용한 내부망 호스트는 http도 허용한다.
        e[key] = "주소를 https://로 시작하는 형식으로 입력해 주세요.";
      } else if (isPrivateHost(url.hostname) && !allowed) {
        e[key] = "이 주소는 점검할 수 없습니다. 내부망 주소는 관리자에게 허용을 요청해 주세요.";
      }
    });
  } else {
    if (!opts.hasRoots) e.rootId = "점검할 수 있는 폴더가 없습니다. 관리자에게 폴더 허용을 요청해 주세요.";
    else if (!values.rootId) e.rootId = "허용 폴더를 선택해 주세요.";
    if (!isSafeRelativePath(values.subPath)) e.subPath = "이 경로는 점검할 수 없습니다. 허용된 폴더 안의 하위 경로를 입력해 주세요.";
    values.entryFiles.forEach((file, i) => {
      if (!file.trim() || !isSafeRelativePath(file)) e[`entryFiles.${i}`] = "시작 파일 이름을 확인해 주세요. 허용된 폴더 안의 파일만 지정할 수 있습니다.";
    });
  }

  for (const [field, limit] of Object.entries(LIMITS)) {
    const n = Number(values[field as keyof typeof LIMITS]);
    if (!Number.isInteger(n) || n < limit.min || n > limit.max) {
      e[field] = `${limit.label}는 ${limit.min}~${limit.max} 사이의 숫자로 입력해 주세요.`;
    }
  }

  if (!values.consent) e.consent = "허락받은 사이트만 점검한다는 내용에 동의해 주세요.";
  return e;
}

/** 오류가 있는 첫 필드의 id (화면 순서대로). Bloom 10.2: 제출 실패 시 첫 오류 필드로 포커스 */
export function firstErrorId(errors: FormErrors): string | null {
  const order = ["name", "rootId", "subPath", "consent"];
  const keys = Object.keys(errors);
  const urlKey = keys.find((k) => k.startsWith("startUrls."));
  const entryKey = keys.find((k) => k.startsWith("entryFiles."));
  const optionKey = Object.keys(LIMITS).find((k) => errors[k]);
  const ordered = [order[0], urlKey, order[1], order[2], entryKey, optionKey, order[3]].filter((k): k is string => !!k && !!errors[k]);
  return ordered[0] ?? null;
}

export const fieldId = (key: string) => {
  if (key.startsWith("startUrls.")) return `start-url-${key.split(".")[1]}`;
  if (key.startsWith("entryFiles.")) return `entry-file-${key.split(".")[1]}`;
  const map: Record<string, string> = { name: "project-name", rootId: "allowed-root", subPath: "sub-path", maxDepth: "opt-depth", maxPages: "opt-pages", waitSeconds: "opt-timeout", sameBoardPages: "opt-board", consent: "consent" };
  return map[key] ?? key;
};
