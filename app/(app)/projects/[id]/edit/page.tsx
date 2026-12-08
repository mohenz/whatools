import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectFormScreen } from "@/features/projects/project-form-screen";
import { getProject, getProjectFormValues, listAllowedHostValues, listRootOptions } from "@/server/repo";

export async function generateMetadata({ params }: PageProps<"/projects/[id]/edit">): Promise<Metadata> {
  const project = await getProject((await params).id);
  return { title: project ? `프로젝트 수정 · ${project.name}` : "프로젝트 수정" };
}

export default async function EditProjectPage({ params }: PageProps<"/projects/[id]/edit">) {
  const { id } = await params;
  const [initial, roots, allowedHosts] = await Promise.all([getProjectFormValues(id), listRootOptions(), listAllowedHostValues()]);
  if (!initial) notFound();
  return <ProjectFormScreen mode="edit" projectId={id} initial={initial} roots={roots} allowedHosts={allowedHosts} />;
}
