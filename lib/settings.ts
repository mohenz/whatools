const HOST_RE = /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:\d{1,5})?$/i;

/** 점검 허용 호스트: 주소와 포트만(예: localhost:3060). 스킴·경로·공백은 거부한다 */
export function validateHost(value: string): string | null {
  const v = value.trim();
  if (!v) return "호스트를 입력해 주세요.";
  if (!HOST_RE.test(v)) return "호스트는 localhost:3060처럼 주소와 포트만 입력해 주세요.";
  const port = v.split(":")[1];
  if (port && Number(port) > 65535) return "포트는 65535 이하의 숫자로 입력해 주세요.";
  return null;
}

const FORBIDDEN_ROOTS = [/^[a-z]:\\?$/i, /^[a-z]:\\(windows|program files|program files \(x86\)|programdata)(\\|$)/i, /^[a-z]:\\users\\?$/i];

/** 점검 허용 폴더: 드라이브 전체·시스템 폴더·사용자 홈 전체·UNC·`..` 경로는 등록할 수 없다(설계 v0.2 6장). 서버가 다시 검사한다. */
export function validateFolderPath(value: string): string | null {
  const v = value.trim();
  if (!v) return "폴더 경로를 입력해 주세요.";
  if (!/^[a-z]:\\/i.test(v)) return "폴더 경로를 D:\\sites\\welfare-out처럼 전체 경로로 입력해 주세요.";
  if (v.split("\\").includes("..") || v.includes("/") || v.startsWith("\\\\")) return "이 폴더는 등록할 수 없습니다. 경로에 .. 나 / 를 쓸 수 없습니다.";
  if (FORBIDDEN_ROOTS.some((re) => re.test(v))) return "이 폴더는 등록할 수 없습니다. 드라이브 전체나 시스템 폴더는 허용할 수 없습니다.";
  return null;
}

export interface NewUserInput {
  loginId: string;
  password: string;
}

export function validateNewUser({ loginId, password }: NewUserInput): Partial<Record<keyof NewUserInput, string>> {
  const e: Partial<Record<keyof NewUserInput, string>> = {};
  if (!/^[a-z0-9]{4,20}$/.test(loginId.trim())) e.loginId = "아이디는 영문 소문자와 숫자 4~20자로 입력해 주세요.";
  if (password.length < 10) e.password = "임시 비밀번호는 10자 이상으로 입력해 주세요.";
  return e;
}

export const SETTINGS_TABS = ["users", "hosts", "folders"] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number];
export const isSettingsTab = (v: string | undefined): v is SettingsTab => !!v && (SETTINGS_TABS as readonly string[]).includes(v);
