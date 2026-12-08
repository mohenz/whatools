import { RULES } from "@/lib/kwcag";

/** 자동 점검을 구현한 검사항목. 나머지는 "자동 점검 미지원"으로 사람이 확인하도록 남긴다(준수로 찍지 않는다). */
export const IMPLEMENTED = new Set<string>([
  "5.1.1", "5.2.1", "5.3.1", "5.4.2", "5.4.3", "6.1.2", "6.1.3", "6.4.1", "6.4.2", "6.4.3", "6.5.3", "7.1.1", "7.2.1", "7.3.2", "8.1.1",
]);

export const NOT_IMPLEMENTED = RULES.filter((r) => !IMPLEMENTED.has(r.no)).map((r) => r.no);
