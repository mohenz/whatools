import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ManualCheckScreen } from "@/features/scans/manual-check-screen";
import type { FindingView } from "@/lib/item-view";
import { manualTargets } from "@/lib/manual";
import { getScan, listAllFindings, listManualChecks, listPages } from "@/server/repo";
import { buildRows } from "@/lib/scan-view";

export async function generateMetadata({ params }: PageProps<"/scans/[scanId]/manual">): Promise<Metadata> {
  const found = await getScan((await params).scanId);
  return { title: found ? `수동 점검 · ${found.project.name}` : "수동 점검" };
}

export default async function ManualPage({ params }: PageProps<"/scans/[scanId]/manual">) {
  const { scanId } = await params;
  const found = await getScan(scanId);
  if (!found || found.scan.results.length === 0) notFound();
  const allRows = buildRows(found.scan.results);
  const targets = manualTargets(allRows);
  const [seed, pages, all] = await Promise.all([listManualChecks(scanId), listPages(scanId), listAllFindings(scanId)]);
  const findings: Record<string, FindingView[]> = {};
  for (const f of all) {
    (findings[f.ruleNo] ??= []).push({ ...f, pageTarget: pages.find((p) => p.id === f.pageId)?.target ?? "", shot: pages.find((p) => p.id === f.pageId)?.shot });
  }
  return <ManualCheckScreen scanId={scanId} project={found.project} rows={targets} allRows={allRows} findings={findings} seed={seed} />;
}
