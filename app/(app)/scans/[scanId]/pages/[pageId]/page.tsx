import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageDetailScreen } from "@/features/scans/page-detail-screen";
import { getPage, getScan } from "@/server/repo";

export async function generateMetadata({ params }: PageProps<"/scans/[scanId]/pages/[pageId]">): Promise<Metadata> {
  const { scanId, pageId } = await params;
  const [found, detail] = [await getScan(scanId), await getPage(scanId, pageId)];
  return { title: found && detail ? `페이지 상세 · ${detail.page.title} · ${found.project.name}` : "페이지 상세" };
}

export default async function PageDetailPage({ params }: PageProps<"/scans/[scanId]/pages/[pageId]">) {
  const { scanId, pageId } = await params;
  const [found, detail] = await Promise.all([getScan(scanId), getPage(scanId, pageId)]);
  if (!found || !detail) notFound();
  return <PageDetailScreen scanId={scanId} project={found.project} page={detail.page} findings={detail.findings} />;
}
