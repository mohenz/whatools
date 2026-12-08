import type { Finding } from "@/lib/types";

/** 아직 id·pageId가 붙지 않은 발견 */
export type RawFinding = Omit<Finding, "id" | "pageId">;
