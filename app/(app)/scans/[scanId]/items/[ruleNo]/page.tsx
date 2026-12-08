import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemDetailScreen } from "@/features/scans/item-detail-screen";
import { isFindingFilter, type FindingView } from "@/lib/item-view";
import { getRule } from "@/lib/kwcag";
import { getScan, listFindings, listPages } from "@/server/repo";
import { buildRows } from "@/lib/scan-view";

export async function generateMetadata({ params }: PageProps<"/scans/[scanId]/items/[ruleNo]">): Promise<Metadata> {
  const { scanId, ruleNo } = await params;
  const [found, rule] = [await getScan(scanId), getRule(ruleNo)];
  return { title: found && rule ? `항목 상세 ${rule.no} · ${found.project.name}` : "항목 상세" };
}

export default async function ItemPage({ params, searchParams }: PageProps<"/scans/[scanId]/items/[ruleNo]">) {
  const { scanId, ruleNo } = await params;
  const sp = await searchParams;
  const found = await getScan(scanId);
  const rule = getRule(ruleNo);
  if (!found || !rule) notFound();
  const row = buildRows(found.scan.results).find((r) => r.rule.no === ruleNo)!;
  const [raw, pages] = await Promise.all([listFindings(scanId, ruleNo), listPages(scanId)]);
  const findings: FindingView[] = raw.map((f) => {
    const pg = pages.find((p) => p.id === f.pageId);
    return { ...f, pageTarget: pg?.target ?? "", shot: pg?.shot };
  });
  const judge = typeof sp.judge === "string" ? sp.judge : undefined;
  return <ItemDetailScreen scanId={scanId} project={found.project} row={row} findings={findings} initialFilter={isFindingFilter(judge) ? judge : "전체"} />;
}
