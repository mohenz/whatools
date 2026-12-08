import type { Metadata } from "next";
import { ProjectFormScreen } from "@/features/projects/project-form-screen";
import { listAllowedHostValues, listRootOptions } from "@/server/repo";

export const metadata: Metadata = { title: "프로젝트 만들기" };

export default async function NewProjectPage() {
  const [roots, allowedHosts] = await Promise.all([listRootOptions(), listAllowedHostValues()]);
  return <ProjectFormScreen mode="create" roots={roots} allowedHosts={allowedHosts} />;
}
