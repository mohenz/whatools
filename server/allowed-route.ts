import { CURRENT_USER } from "@/lib/mock/session";
import { validateFolderPath, validateHost } from "@/lib/settings";
import { crossOrigin, isAdmin, json, readJsonBody } from "./api";
import { addAllowed, removeAllowed } from "./repo";

/** 점검 허용 호스트·폴더 등록/삭제. 관리자만 쓸 수 있다(설계 v0.2 6장). */
export function allowedHandlers(kind: "hosts" | "folders") {
  const validate = kind === "hosts" ? validateHost : validateFolderPath;
  return {
    async POST(request: Request) {
      if (crossOrigin(request)) return json({ message: "허용되지 않은 요청입니다." }, 403);
      if (!isAdmin()) return json({ message: "관리자만 할 수 있습니다." }, 403);
      const body = await readJsonBody(request);
      const value = typeof body?.value === "string" ? body.value.trim() : "";
      const note = typeof body?.note === "string" ? body.note.slice(0, 200) : "";
      const problem = validate(value);
      if (problem) return json({ message: problem }, 400);
      const r = addAllowed(kind, { value, note, createdBy: CURRENT_USER.name, createdAt: new Date().toISOString() });
      return r === "duplicate" ? json({ message: kind === "hosts" ? "이미 등록된 호스트입니다." : "이미 등록된 폴더입니다." }, 409) : json({ value }, 201);
    },
    async DELETE(request: Request) {
      if (crossOrigin(request)) return json({ message: "허용되지 않은 요청입니다." }, 403);
      if (!isAdmin()) return json({ message: "관리자만 할 수 있습니다." }, 403);
      const value = new URL(request.url).searchParams.get("value") ?? "";
      return removeAllowed(kind, value) ? json({ value }) : json({ message: "등록된 항목이 없습니다." }, 404);
    },
  };
}
