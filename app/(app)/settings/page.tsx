import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SettingsScreen } from "@/features/settings/settings-screen";
import { listAllowedFolders, listAllowedHosts, listProjects, listUsers } from "@/server/repo";
import { CURRENT_USER } from "@/lib/mock/session";
import { isSettingsTab } from "@/lib/settings";

export const metadata: Metadata = { title: "설정" };

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  // 관리자만 볼 수 있다. ponytail: 실제 권한 검사는 세션 구현 때 서버에서 한다
  if (CURRENT_USER.role !== "관리자") notFound();
  const sp = await searchParams;
  const tab = typeof sp.tab === "string" ? sp.tab : undefined;
  const [users, hosts, folders, projects] = await Promise.all([listUsers(), listAllowedHosts(), listAllowedFolders(), listProjects()]);
  // ponytail: 목업에서는 폴더 프로젝트가 첫 번째 허용 폴더를 쓴다고 가정한다
  const projectCountByFolder = { [folders[0]?.value ?? ""]: projects.filter((p) => p.project.targetType === "폴더").length };
  return <SettingsScreen users={users} hosts={hosts} folders={folders} currentLoginId="kimminjun" projectCountByFolder={projectCountByFolder} initialTab={isSettingsTab(tab) ? tab : "users"} />;
}
