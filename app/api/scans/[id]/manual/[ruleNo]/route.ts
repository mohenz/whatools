import { getRule } from "@/lib/kwcag";
import { crossOrigin, json, readJsonBody } from "@/server/api";
import { saveManualCheck } from "@/server/repo";
import { scanExists } from "@/server/store";

const RESULTS = ["준수", "위반", "해당없음", "미확인"] as const;

export async function PUT(request: Request, ctx: RouteContext<"/api/scans/[id]/manual/[ruleNo]">) {
  if (crossOrigin(request)) return json({ message: "허용되지 않은 요청입니다." }, 403);
  const { id, ruleNo } = await ctx.params;
  if (!scanExists(id) || !getRule(ruleNo)) return json({ message: "점검 또는 검사항목을 찾을 수 없습니다." }, 404);
  const body = await readJsonBody(request);
  const result = body?.result;
  if (!body || !RESULTS.includes(result as (typeof RESULTS)[number])) return json({ message: "결과 값이 올바르지 않습니다." }, 400);
  const memo = typeof body.memo === "string" ? body.memo.slice(0, 2000) : "";
  saveManualCheck(id, { ruleNo, result: result as (typeof RESULTS)[number], memo });
  return json({ ruleNo });
}
