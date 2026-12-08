import { crossOrigin, json } from "@/server/api";
import { cancelScan } from "@/server/repo";

export async function POST(request: Request, ctx: RouteContext<"/api/scans/[id]/cancel">) {
  if (crossOrigin(request)) return json({ message: "허용되지 않은 요청입니다." }, 403);
  const { id } = await ctx.params;
  return cancelScan(id) ? json({ id }) : json({ message: "진행 중인 점검이 아닙니다." }, 409);
}
