import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScanResultScreen } from "@/features/scans/scan-result-screen";
import { manualProgress } from "@/lib/manual";
import { getScan, listManualChecks, listScans } from "@/server/repo";
import { buildRows, isVerdictFilter } from "@/lib/scan-view";

export async function generateMetadata({ params }: PageProps<"/scans/[scanId]">): Promise<Metadata> {
  const found = await getScan((await params).scanId);
  return { title: found ? `점검 결과 · ${found.project.name}` : "점검 결과" };
}

export default async function ScanPage({ params, searchParams }: PageProps<"/scans/[scanId]">) {
  const { scanId } = await params;
  const sp = await searchParams;
  const found = await getScan(scanId);
  if (!found) notFound();
  const { scan, project } = found;
  const rows = buildRows(scan.results);
  const [history, checks] = await Promise.all([listScans(project.id), listManualChecks(scan.id)]);
  const judge = typeof sp.judge === "string" ? sp.judge : undefined;
  return (
    <ScanResultScreen
      project={project}
      scan={scan}
      history={history}
      rows={rows}
      manualRemaining={manualProgress(rows, checks).remaining}
      initialFilter={isVerdictFilter(judge) ? judge : "전체"}
    />
  );
}
