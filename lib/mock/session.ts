// ponytail: 실제 세션(아키텍처 설계 v0.2 4장 sessions) 구현 전까지 쓰는 고정 사용자
import type { Role } from "@/lib/types";

export const CURRENT_USER: { name: string; role: Role } = { name: "김민준", role: "관리자" };
