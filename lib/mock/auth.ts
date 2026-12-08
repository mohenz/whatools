// ponytail: 실제 로그인(서버 세션·scrypt·시도 제한, 아키텍처 설계 4·6장) 구현 전까지 쓰는 목업.
// 규칙: 비밀번호가 "wrong"이면 실패, 연속 5회 실패하면 잠금(설계 6장 로그인 시도 제한과 같은 동작).
let failures = 0;

export type LoginResult = { ok: true } | { ok: false; reason: "invalid" | "locked" };

export async function mockLogin(_username: string, password: string): Promise<LoginResult> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (failures >= 5) return { ok: false, reason: "locked" };
  if (password === "wrong") {
    failures += 1;
    return { ok: false, reason: failures >= 5 ? "locked" : "invalid" };
  }
  failures = 0;
  return { ok: true };
}
