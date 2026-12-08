import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ScanResultScreen } from "@/features/scans/scan-result-screen";
import { getProject } from "@/server/repo";

export async function generateMetadata({ params }: PageProps<"/projects/[id]">): Promise<Metadata> {
  const project = await getProject((await params).id);
  return { title: project ? `점검 결과 · ${project.name}` : "점검 결과" };
}

// 프로젝트를 고르면 최신 점검 결과로 이동한다(의뢰서 SC-02). 점검한 적이 없으면 같은 화면에서 "점검 전" 상태를 보여 준다.
export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  const project = await getProject((await params).id);
  if (!project) notFound();
  if (project.latestScanId) redirect(`/scans/${project.latestScanId}`);
  return <ScanResultScreen project={project} history={[]} rows={[]} manualRemaining={0} initialFilter="전체" />;
}
