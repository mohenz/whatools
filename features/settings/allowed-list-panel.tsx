"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { DataRows } from "@/components/common/data-rows";
import { FieldError } from "@/components/common/field-error";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/lib/format";
import { CURRENT_USER } from "@/lib/mock/session";
import type { AllowedEntry } from "@/lib/types";

interface Props {
  kind: "host" | "folder";
  initial: AllowedEntry[];
  validate: (value: string) => string | null;
  /** 삭제 확인에 덧붙일 문구(예: 이 폴더를 쓰는 프로젝트 수) */
  deleteNote?: (entry: AllowedEntry) => string | null;
}

const TEXT = {
  host: { intro: "내부망·내 PC 주소는 기본적으로 점검할 수 없습니다. 점검이 필요한 호스트를 등록하세요.", field: "호스트", placeholder: "localhost:3060", memoPlaceholder: "내 프로젝트 개발 서버", add: "호스트 허용", empty: "등록된 호스트가 없습니다", title: "호스트 허용을 삭제할까요?", unit: "호스트" },
  folder: { intro: "이 서버(PC)에 있는 폴더입니다. 등록한 폴더 아래의 HTML 파일만 점검할 수 있습니다.", field: "폴더 경로", placeholder: "D:\\sites\\welfare-out", memoPlaceholder: "복지누리집 정적 산출물", add: "폴더 허용", empty: "등록된 폴더가 없습니다", title: "폴더 허용을 삭제할까요?", unit: "폴더" },
} as const;

export function AllowedListPanel({ kind, initial, validate, deleteNote }: Props) {
  const t = TEXT[kind];
  const [items, setItems] = useState(initial);
  const [value, setValue] = useState("");
  const [memo, setMemo] = useState("");
  const [error, setError] = useState<string | undefined>();
  const inputRef = useRef<HTMLInputElement>(null);
  const id = `${kind}-input`;

  const endpoint = kind === "host" ? "/api/settings/allowed-hosts" : "/api/settings/allowed-roots";

  async function add(event: React.FormEvent) {
    event.preventDefault();
    const v = value.trim();
    const problem = validate(v) ?? (items.some((i) => i.value.toLowerCase() === v.toLowerCase()) ? `이미 등록된 ${t.unit}입니다.` : null);
    if (problem) {
      setError(problem);
      inputRef.current?.focus(); // Bloom 10.2: 오류 필드로 포커스
      return;
    }
    const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: v, note: memo.trim() }) });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { message?: string };
      setError(body.message ?? "등록하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      inputRef.current?.focus();
      return;
    }
    setItems((cur) => [...cur, { value: v, note: memo.trim(), createdBy: CURRENT_USER.name, createdAt: new Date().toISOString() }]);
    setValue("");
    setMemo("");
    setError(undefined);
    toast.success(`${t.unit}을(를) 등록했습니다.`);
  }

  async function remove(entry: AllowedEntry) {
    const res = await fetch(`${endpoint}?value=${encodeURIComponent(entry.value)}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }
    setItems((cur) => cur.filter((i) => i.value !== entry.value));
    toast.success(`${t.unit} 허용을 삭제했습니다.`);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-3xl text-sm text-muted-foreground">{t.intro}</p>

      <form onSubmit={add} noValidate className="grid items-start gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-2">
          <Label htmlFor={id}>{t.field}</Label>
          <Input id={id} name="value" ref={inputRef} autoComplete="off" spellCheck={false} placeholder={t.placeholder} value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} />
          <FieldError id={`${id}-error`} message={error} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${kind}-memo`}>메모</Label>
          <Input id={`${kind}-memo`} name="note" autoComplete="off" placeholder={t.memoPlaceholder} value={memo} onChange={(e) => setMemo(e.target.value)} />
        </div>
        <div className="md:pt-[1.625rem]">
          <Button type="submit" size="lg">
            {t.add}
          </Button>
        </div>
      </form>

      {items.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>{t.empty}</EmptyTitle>
            <EmptyDescription>위에서 {t.unit}을(를) 추가하면 점검 대상으로 쓸 수 있습니다.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <DataRows
          caption={`점검 허용 ${t.unit} 목록`}
          items={items}
          getKey={(i) => i.value}
          columns={[
            { header: t.field, cell: (i) => i.value, mono: true },
            { header: "메모", cell: (i) => i.note || "-" },
            { header: "등록자", cell: (i) => i.createdBy },
            { header: "등록일", cell: (i) => formatDate(i.createdAt) },
          ]}
          actions={(entry) => (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="destructive" aria-label={`${entry.value} 삭제`}>
                  삭제
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t.title}</AlertDialogTitle>
                  <AlertDialogDescription>
                    <span className="font-mono text-[13px] break-all">{entry.value}</span>
                    {deleteNote?.(entry) ? ` ${deleteNote(entry)}` : ""}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction variant="destructive" onClick={() => remove(entry)}>
                    {t.unit} 허용 삭제
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        />
      )}
    </div>
  );
}
