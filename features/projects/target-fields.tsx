import { Info, Plus } from "lucide-react";
import { FieldError } from "@/components/common/field-error";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FormErrors, ProjectFormValues } from "@/lib/project-form";
import type { useProjectForm } from "./use-project-form";

type Form = ReturnType<typeof useProjectForm>;
interface Props {
  values: ProjectFormValues;
  errors: FormErrors;
  roots: { id: string; label: string }[];
  form: Pick<Form, "set" | "setListItem" | "addListItem" | "removeListItem">;
}

function ListField({ label, name, keyName, placeholder, type, addLabel, values, errors, form }: { label: string; name: string; keyName: "startUrls" | "entryFiles"; placeholder?: string; type: string; addLabel: string } & Omit<Props, "roots">) {
  const list = values[keyName];
  const prefix = keyName === "startUrls" ? "start-url" : "entry-file";
  return (
    <div className="flex flex-col gap-2">
      {list.map((value, i) => {
        const err = errors[`${keyName}.${i}`];
        const id = `${prefix}-${i}`;
        return (
          <div key={i} className="flex flex-col gap-2">
            <Label htmlFor={id}>{list.length > 1 ? `${label} ${i + 1}` : label}</Label>
            <div className="flex items-center gap-2">
              <Input
                id={id}
                name={`${name}[${i}]`}
                type={type}
                inputMode={type === "url" ? "url" : undefined}
                autoComplete="off"
                spellCheck={false}
                placeholder={placeholder}
                value={value}
                onChange={(e) => form.setListItem(keyName, i, e.target.value)}
                aria-invalid={err ? true : undefined}
                aria-describedby={err ? `${id}-error` : undefined}
              />
              {list.length > 1 && (
                <Button type="button" variant="ghost" className="shrink-0" aria-label={`${label} ${i + 1} 삭제`} onClick={() => form.removeListItem(keyName, i)}>
                  삭제
                </Button>
              )}
            </div>
            <FieldError id={`${id}-error`} message={err} />
          </div>
        );
      })}
      <div>
        <Button type="button" variant="outline" onClick={() => form.addListItem(keyName)}>
          <Plus aria-hidden="true" data-icon="inline-start" />
          {addLabel}
        </Button>
      </div>
    </div>
  );
}

export function UrlTargetFields({ values, errors, form }: Omit<Props, "roots">) {
  return <ListField label="시작 주소" name="startUrls" keyName="startUrls" type="url" placeholder="https://" addLabel="주소 추가" values={values} errors={errors} form={form} />;
}

export function FolderTargetFields({ values, errors, roots, form }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <Alert>
        <Info aria-hidden="true" />
        <AlertDescription>이 서버의 폴더에 있는 HTML 파일만 점검합니다. PHP·JSP처럼 서버에서 실행해야 완성되는 파일은 점검할 수 없습니다.</AlertDescription>
      </Alert>

      <div className="flex flex-col gap-2">
        <Label htmlFor="allowed-root">허용 폴더</Label>
        {roots.length === 0 ? (
          <p id="allowed-root-error" className="text-sm text-destructive">
            점검할 수 있는 폴더가 없습니다. 관리자에게 폴더 허용을 요청해 주세요.
          </p>
        ) : (
          <>
            <Select name="rootId" value={values.rootId} onValueChange={(v) => form.set("rootId", v)}>
              <SelectTrigger id="allowed-root" className="w-full" aria-invalid={errors.rootId ? true : undefined} aria-describedby={errors.rootId ? "allowed-root-error" : undefined}>
                <SelectValue placeholder="허용 폴더를 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {roots.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="allowed-root-error" message={errors.rootId} />
          </>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="sub-path">하위 경로 (선택)</Label>
        <Input
          id="sub-path"
          name="subPath"
          autoComplete="off"
          spellCheck={false}
          placeholder="복지/소식"
          value={values.subPath}
          onChange={(e) => form.set("subPath", e.target.value)}
          aria-invalid={errors.subPath ? true : undefined}
          aria-describedby={errors.subPath ? "sub-path-error" : "sub-path-hint"}
        />
        <p id="sub-path-hint" className="text-[13px] leading-5 text-muted-foreground">
          허용 폴더 아래의 상대 경로입니다. 비워 두면 허용 폴더 전체가 대상입니다.
        </p>
        <FieldError id="sub-path-error" message={errors.subPath} />
      </div>

      <ListField label="시작 파일" name="entryFiles" keyName="entryFiles" type="text" placeholder="index.html" addLabel="시작 파일 추가" values={values} errors={errors} form={form} />
    </div>
  );
}
