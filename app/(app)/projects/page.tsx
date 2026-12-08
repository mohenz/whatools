import type { Metadata } from "next";
import { ProjectListScreen } from "@/features/projects/project-list-screen";
import { parsePageSize } from "@/lib/list";
import { listProjects } from "@/server/repo";

export const metadata: Metadata = { title: "프로젝트" };

export default async function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = typeof sp.page === "string" ? Number(sp.page) : 1;
  const items = await listProjects();
  return <ProjectListScreen items={items} initialQuery={q} initialPage={Number.isFinite(page) ? page : 1} initialPageSize={parsePageSize(sp.pageSize)} />;
}
