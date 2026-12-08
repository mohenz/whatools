import { crossOrigin, json, parseProjectValues, readJsonBody } from "@/server/api";
import { validateProject } from "@/lib/project-form";
import { createProject, listAllowedFolders, listAllowedHostValues } from "@/server/repo";

export async function POST(request: Request) {
  if (crossOrigin(request)) return json({ message: "허용되지 않은 요청입니다." }, 403);
  const body = await readJsonBody(request);
  if (!body) return json({ message: "요청 형식이 올바르지 않습니다." }, 400);
  const values = parseProjectValues(body);
  const [hosts, folders] = await Promise.all([listAllowedHostValues(), listAllowedFolders()]);
  const errors = validateProject(values, { allowedHosts: hosts, hasRoots: folders.length > 0 });
  if (Object.keys(errors).length > 0) return json({ errors }, 400);
  return json({ id: createProject(values) }, 201);
}
