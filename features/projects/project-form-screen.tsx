"use client";

import Link from "next/link";
import { Globe, Folder, Loader2 } from "lucide-react";
import { CheckChoice, RadioChoice } from "@/components/common/choice";
import { FieldError } from "@/components/common/field-error";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import type { ProjectFormValues } from "@/lib/project-form";
import { AdvancedOptions } from "./advanced-options";
import { FolderTargetFields, UrlTargetFields } from "./target-fields";
import { useProjectForm } from "./use-project-form";

interface Props {
  mode: "create" | "edit";
  projectId?: string;
  initial?: ProjectFormValues;
  roots: { id: string; label: string }[];
  allowedHosts: string[];
}

export function ProjectFormScreen({ mode, projectId, initial, roots, allowedHosts }: Props) {
  const form = useProjectForm({ mode, projectId, initial, roots, allowedHosts });
  const { values, errors } = form;
  const isCreate = mode === "create";

  return (
    <>
      <h1 className="text-2xl leading-[34px] font-bold">{isCreate ? "프로젝트 만들기" : "프로젝트 수정"}</h1>

      <form onSubmit={form.submit} noValidate className="flex max-w-3xl flex-col gap-6 rounded-lg border bg-card shadow-xs p-4 text-card-foreground md:p-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="project-name">프로젝트 이름</Label>
          <Input
            id="project-name"
            name="name"
            autoComplete="off"
            value={values.name}
            onChange={(e) => form.set("name", e.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "project-name-error" : undefined}
          />
          <FieldError id="project-name-error" message={errors.name} />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">점검 대상 종류</legend>
          <RadioGroup name="targetType" value={values.targetType} onValueChange={(v) => form.setTargetType(v as "주소" | "폴더")} className="grid gap-3 sm:grid-cols-2">
            <RadioChoice id="type-url" value="주소">
              <Globe className="size-4 text-muted-foreground" aria-hidden="true" />
              웹사이트 주소
            </RadioChoice>
            <RadioChoice id="type-folder" value="폴더">
              <Folder className="size-4 text-muted-foreground" aria-hidden="true" />
              서버 폴더
            </RadioChoice>
          </RadioGroup>
          <div aria-live="polite" className="sr-only">
            {form.announce}
          </div>
        </fieldset>

        {values.targetType === "주소" ? (
          <UrlTargetFields values={values} errors={errors} form={form} />
        ) : (
          <FolderTargetFields values={values} errors={errors} roots={roots} form={form} />
        )}

        <AdvancedOptions values={values} errors={errors} open={form.advancedOpen} onOpenChange={form.setAdvancedOpen} form={form} />

        <div className="flex flex-col gap-2 border-t pt-4">
          <CheckChoice id="consent" checked={values.consent} onCheckedChange={(v) => form.set("consent", v)} describedBy={errors.consent ? "consent-error" : undefined} invalid={!!errors.consent}>
            점검 대상 사이트의 관리 주체가 허락한 범위에서만 점검합니다.
          </CheckChoice>
          <FieldError id="consent-error" message={errors.consent} />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button asChild variant="ghost">
            <Link href="/projects">취소</Link>
          </Button>
          <Button type="submit" size="lg" disabled={form.submitting}>
            {form.submitting && <Loader2 className="animate-spin" aria-hidden="true" data-icon="inline-start" />}
            {form.submitting ? "저장 중…" : isCreate ? "프로젝트 생성" : "변경사항 저장"}
          </Button>
        </div>
      </form>

      {!isCreate && (
        <section aria-labelledby="danger-heading" className="flex max-w-3xl flex-col gap-3 rounded-xl border border-destructive/40 p-4 md:p-6">
          <h2 id="danger-heading" className="text-lg font-semibold">
            프로젝트 삭제
          </h2>
          <p className="text-sm text-muted-foreground">이 프로젝트와 지금까지 저장된 점검 이력이 모두 삭제되며 되돌릴 수 없습니다.</p>
          <div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="destructive">
                  프로젝트 삭제
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>프로젝트를 삭제할까요?</AlertDialogTitle>
                  <AlertDialogDescription>이 프로젝트와 지금까지 저장된 점검 이력이 모두 삭제되며 되돌릴 수 없습니다.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction variant="destructive" onClick={form.remove}>
                    프로젝트 삭제
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>
      )}
    </>
  );
}
