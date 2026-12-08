import { connection } from "next/server";
import { readShot } from "@/server/store";

export async function GET(_req: Request, ctx: RouteContext<"/api/scans/[id]/pages/[pageId]/screenshot">) {
  await connection();
  const { id, pageId } = await ctx.params;
  const data = readShot(id, pageId);
  if (!data) return new Response("스크린샷이 없습니다.", { status: 404 });
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=300" } });
}
