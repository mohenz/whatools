import { ChevronDown } from "lucide-react";
import { CheckChoice, RadioChoice } from "@/components/common/choice";
import { FieldError } from "@/components/common/field-error";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { LIMITS, type FormErrors, type ProjectFormValues } from "@/lib/project-form";
import type { useProjectForm } from "./use-project-form";

type Form = ReturnType<typeof useProjectForm>;

interface NumberProps {
  id: string;
  name: keyof typeof LIMITS;
  unit: string;
  values: ProjectFormValues;
  errors: FormErrors;
  set: Form["set"];
}

function NumberField({ id, name, unit, values, errors, set }: NumberProps) {
  const { min, max, label } = LIMITS[name];
  const err = errors[name];
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {label} ({min}~{max})
      </Label>
      <div className="flex items-center gap-2">
        <Input
          id={id}
          name={name}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          className="max-w-32"
          value={values[name]}
          onChange={(e) => set(name, e.target.value)}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${id}-error` : undefined}
        />
        <span className="text-sm text-muted-foreground">{unit}</span>
      </div>
      <FieldError id={`${id}-error`} message={err} />
    </div>
  );
}

export function AdvancedOptions({ values, errors, open, onOpenChange, form }: { values: ProjectFormValues; errors: FormErrors; open: boolean; onOpenChange: (open: boolean) => void; form: Pick<Form, "set"> }) {
  const common = { values, errors, set: form.set };
  const isFolder = values.targetType === "폴더";
  return (
    <Collapsible open={open} onOpenChange={onOpenChange} className="border-t pt-4">
      <CollapsibleTrigger asChild>
        <Button type="button" variant="ghost" className="w-full justify-between px-0 text-base font-semibold hover:bg-transparent">
          상세 옵션
          <ChevronDown aria-hidden="true" data-icon="inline-end" className="transition-transform [[data-state=open]_&]:rotate-180" />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col gap-4 pt-2">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField id="opt-depth" name="maxDepth" unit="단계" {...common} />
          <NumberField id="opt-pages" name="maxPages" unit="쪽" {...common} />
          <NumberField id="opt-timeout" name="waitSeconds" unit="초" {...common} />
          <NumberField id="opt-board" name="sameBoardPages" unit="쪽" {...common} />
        </div>

        {isFolder && (
          <>
            <div className="flex flex-col gap-2">
              <Label htmlFor="opt-exts">점검 파일 확장자</Label>
              <Input id="opt-exts" name="fileExts" autoComplete="off" spellCheck={false} value={values.fileExts} onChange={(e) => form.set("fileExts", e.target.value)} aria-describedby="opt-exts-hint" />
              <p id="opt-exts-hint" className="text-[13px] leading-5 text-muted-foreground">
                페이지로 점검할 파일 종류입니다. 쉼표로 구분합니다.
              </p>
            </div>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium">시작 방법</legend>
              <RadioGroup name="startMode" value={values.startMode} onValueChange={(v) => form.set("startMode", v as ProjectFormValues["startMode"])} className="grid gap-3 sm:grid-cols-2" aria-describedby="start-mode-hint">
                <RadioChoice id="mode-links" value="links">
                  링크 따라가기
                </RadioChoice>
                <RadioChoice id="mode-all" value="all">
                  폴더 안 파일 모두
                </RadioChoice>
              </RadioGroup>
              <p id="start-mode-hint" className="text-[13px] leading-5 text-muted-foreground">
                링크로 이어지지 않는 파일은 <strong className="font-semibold">폴더 안 파일 모두</strong>를 선택해야 점검됩니다.
              </p>
            </fieldset>
          </>
        )}

        <div className="flex flex-col gap-2">
          <Label htmlFor="opt-exclude">{isFolder ? "제외 경로" : "제외 주소"}</Label>
          <Textarea id="opt-exclude" name="excludePatterns" rows={2} autoComplete="off" spellCheck={false} placeholder={isFolder ? "archive/" : "/archive/"} value={values.excludePatterns} onChange={(e) => form.set("excludePatterns", e.target.value)} aria-describedby="opt-exclude-hint" />
          <p id="opt-exclude-hint" className="text-[13px] leading-5 text-muted-foreground">
            한 줄에 하나씩 입력합니다.
          </p>
          <CheckChoice id="opt-exclude-sub" checked={values.excludeIncludeSub} onCheckedChange={(v) => form.set("excludeIncludeSub", v)}>
            하위 경로 포함
          </CheckChoice>
        </div>

        {!isFolder && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="opt-priority">우선 점검 주소</Label>
            <Textarea id="opt-priority" name="priorityUrls" rows={2} autoComplete="off" spellCheck={false} value={values.priorityUrls} onChange={(e) => form.set("priorityUrls", e.target.value)} aria-describedby="opt-priority-hint" />
            <p id="opt-priority-hint" className="text-[13px] leading-5 text-muted-foreground">
              최대 페이지 수에 걸려도 먼저 점검합니다. 한 줄에 하나씩 입력합니다.
            </p>
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
