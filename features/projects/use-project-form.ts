"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DEFAULT_VALUES, LIMITS, fieldId, firstErrorId, validateProject, type FormErrors, type ProjectFormValues } from "@/lib/project-form";

interface Options {
  mode: "create" | "edit";
  projectId?: string;
  initial?: ProjectFormValues;
  roots: { id: string; label: string }[];
  allowedHosts: string[];
}

export function useProjectForm({ mode, projectId, initial, roots, allowedHosts }: Options) {
  const router = useRouter();
  const [values, setValues] = useState<ProjectFormValues>(initial ?? DEFAULT_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [announce, setAnnounce] = useState("");
  const submittingRef = useRef(false);

  const set = <K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) => setValues((v) => ({ ...v, [key]: value }));
  const setListItem = (key: "startUrls" | "entryFiles", index: number, value: string) =>
    setValues((v) => ({ ...v, [key]: v[key].map((x, i) => (i === index ? value : x)) }));
  const addListItem = (key: "startUrls" | "entryFiles") => setValues((v) => ({ ...v, [key]: [...v[key], ""] }));
  const removeListItem = (key: "startUrls" | "entryFiles", index: number) =>
    setValues((v) => ({ ...v, [key]: v[key].length > 1 ? v[key].filter((_, i) => i !== index) : v[key] }));

  // 종류를 바꿔도 화면 이동·제출·포커스 이동은 없다. 바뀐 내용만 알린다(KWCAG 7.2.1).
  function setTargetType(type: "주소" | "폴더") {
    set("targetType", type);
    setAnnounce(type === "폴더" ? "점검 대상 종류가 서버 폴더로 바뀌었습니다. 허용 폴더 입력란이 표시됩니다." : "점검 대상 종류가 웹사이트 주소로 바뀌었습니다. 시작 주소 입력란이 표시됩니다.");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return; // Bloom 10.1 중복 실행 방지
    const next = validateProject(values, { allowedHosts, hasRoots: roots.length > 0 });
    setErrors(next);
    const firstKey = firstErrorId(next);
    if (firstKey) {
      const needsAdvanced = Object.keys(LIMITS).includes(firstKey);
      if (needsAdvanced) setAdvancedOpen(true);
      // Bloom 10.2: 첫 오류 필드로 포커스. 접힌 상세 옵션이면 펼친 뒤에 이동한다.
      setTimeout(() => document.getElementById(fieldId(firstKey))?.focus(), needsAdvanced ? 50 : 0);
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch(mode === "create" ? "/api/projects" : `/api/projects/${projectId}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await res.json().catch(() => ({}))) as { id?: string; errors?: FormErrors; message?: string };
      if (!res.ok) {
        // 서버가 다시 검사한 결과가 화면 검사와 다르면 서버 쪽 오류를 필드에 보여 준다
        if (body.errors) {
          setErrors(body.errors);
          const key = firstErrorId(body.errors);
          if (key) setTimeout(() => document.getElementById(fieldId(key))?.focus(), 0);
        } else toast.error(body.message ?? "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
        submittingRef.current = false;
        setSubmitting(false);
        return;
      }
      toast.success(mode === "create" ? "프로젝트를 만들었습니다." : "변경사항을 저장했습니다.");
      router.push(`/projects/${body.id ?? projectId}`);
    } catch {
      toast.error("저장하지 못했습니다. 연결을 확인해 주세요.");
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  async function remove() {
    const res = await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("프로젝트를 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }
    toast.success("프로젝트를 삭제했습니다.");
    router.push("/projects");
  }

  return { values, errors, advancedOpen, setAdvancedOpen, submitting, announce, set, setListItem, addListItem, removeListItem, setTargetType, submit, remove };
}
