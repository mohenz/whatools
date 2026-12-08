import { GuardError, assertAllowedUrl } from "@/engine/guard";
import { crossOrigin, json } from "@/server/api";
import { getProjectFormValues, listAllowedHostValues, resolveProjectRoot, startScan } from "@/server/repo";

// 점검 시작. 사이트를 여는 것은 작업기이고, 여기서는 허용 여부를 먼저 검사해 바로 알려 준다.
export async function POST(request: Request, ctx: RouteContext<"/api/projects/[id]/scans">) {
  if (crossOrigin(request)) return json({ message: "허용되지 않은 요청입니다." }, 403);
  const { id } = await ctx.params;
  const values = await getProjectFormValues(id);
  if (!values) return json({ message: "프로젝트를 찾을 수 없습니다." }, 404);
  if (values.targetType === "폴더") {
    if (!resolveProjectRoot(values.rootId)) return json({ message: "프로젝트의 허용 폴더를 찾을 수 없습니다. 설정에서 폴더를 다시 등록해 주세요." }, 400);
    const scanId = startScan(id, Number(values.maxPages) || 1);
    return scanId ? json({ scanId }, 201) : json({ message: "이미 진행 중인 점검이 있습니다." }, 409);
  }
  const allowed = await listAllowedHostValues();
  try {
    for (const raw of values.startUrls.filter((u) => u.trim())) await assertAllowedUrl(raw.trim(), allowed);
  } catch (e) {
    return json({ message: e instanceof GuardError ? e.message : "주소를 확인할 수 없습니다." }, 400);
  }
  const scanId = startScan(id, Number(values.maxPages) || 1);
  return scanId ? json({ scanId }, 201) : json({ message: "이미 진행 중인 점검이 있습니다." }, 409);
}
