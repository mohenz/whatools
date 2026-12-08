import { crossOrigin, json, parseProjectValues, readJsonBody } from "@/server/api";
import { validateProject } from "@/lib/project-form";
import { deleteProject, listAllowedFolders, listAllowedHostValues, updateProject } from "@/server/repo";

export async function PATCH(request: Request, ctx: RouteContext<"/api/projects/[id]">) {
  if (crossOrigin(request)) return json({ message: "허용되지 않은 요청입니다." }, 403);
  const { id } = await ctx.params;
  const body = await readJsonBody(request);
  if (!body) return json({ message: "요청 형식이 올바르지 않습니다." }, 400);
  const values = parseProjectValues(body);
  const [hosts, folders] = await Promise.all([listAllowedHostValues(), listAllowedFolders()]);
  const errors = validateProject(values, { allowedHosts: hosts, hasRoots: folders.length > 0 });
  if (Object.keys(errors).length > 0) return json({ errors }, 400);
  return updateProject(id, values) ? json({ id }) : json({ message: "프로젝트를 찾을 수 없습니다." }, 404);
}

export async function DELETE(request: Request, ctx: RouteContext<"/api/projects/[id]">) {
  if (crossOrigin(request)) return json({ message: "허용되지 않은 요청입니다." }, 403);
  const { id } = await ctx.params;
  return deleteProject(id) ? json({ id }) : json({ message: "프로젝트를 찾을 수 없습니다." }, 404);
}
