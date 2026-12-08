import { connection } from "next/server";
import { json } from "@/server/api";
import { isWorkerAlive, readScan } from "@/server/store";

// 점검 진행 상태(화면이 3초마다 읽는다)
export async function GET(_req: Request, ctx: RouteContext<"/api/scans/[id]">) {
  await connection();
  const { id } = await ctx.params;
  const scan = readScan(id);
  if (!scan) return json({ message: "점검을 찾을 수 없습니다." }, 404);
  return json({ status: scan.status, donePages: scan.donePages, totalPages: scan.totalPages, error: scan.error ?? null, workerAlive: isWorkerAlive() });
}
