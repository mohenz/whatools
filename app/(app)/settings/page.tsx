import type { Metadata } from "next";
import { SettingsScreen } from "@/features/settings/settings-screen";
import { listAllowedFolders, listAllowedHosts, listProjects } from "@/server/repo";
import { isSettingsTab } from "@/lib/settings";

export const metadata: Metadata = { title: "설정" };

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const sp = await searchParams;
  const tab = typeof sp.tab === "string" ? sp.tab : undefined;
  const [hosts, folders, projects] = await Promise.all([listAllowedHosts(), listAllowedFolders(), listProjects()]);
  // ponytail: 목업에서는 폴더 프로젝트가 첫 번째 허용 폴더를 쓴다고 가정한다
  const projectCountByFolder = { [folders[0]?.value ?? ""]: projects.filter((p) => p.project.targetType === "폴더").length };
  return <SettingsScreen hosts={hosts} folders={folders} projectCountByFolder={projectCountByFolder} initialTab={isSettingsTab(tab) ? tab : "hosts"} />;
}
