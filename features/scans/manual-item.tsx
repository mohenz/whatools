"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { ModeBadge, VerdictBadge } from "@/components/common/badges";
import { RadioChoice } from "@/components/common/choice";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import type { FindingView } from "@/lib/item-view";
import type { Rule } from "@/lib/types";
import type { useManualCheck } from "./use-manual-check";

const RESULTS = ["준수", "위반", "해당없음", "미확인"] as const;
type Manual = ReturnType<typeof useManualCheck>;

const STATUS_TEXT = { idle: "", saving: "저장 중…", saved: "저장됨", error: "저장하지 못했습니다." } as const;

function ResultBadge({ result }: { result: (typeof RESULTS)[number] }) {
  return result === "미확인" ? (
    <Badge variant="outline" className="h-6 px-2.5">
      미확인
    </Badge>
  ) : (
    <VerdictBadge verdict={result} />
  );
}

export function ManualItem({ scanId, rule, findings, manual }: { scanId: string; rule: Rule; findings: FindingView[]; manual: Manual }) {
  const check = manual.get(rule.no);
  const st = manual.status(rule.no);
  const id = `manual-${rule.no.replaceAll(".", "-")}`;

  return (
    <AccordionItem value={rule.no}>
      <AccordionTrigger className="items-center gap-3 px-4 py-3 text-base font-semibold hover:no-underline">
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
          <span>
            {rule.no} {rule.name}
          </span>
          <ModeBadge mode={rule.mode} />
          <ResultBadge result={check.result} />
        </span>
      </AccordionTrigger>
      <AccordionContent className="px-4">
        <div className="flex max-w-3xl flex-col gap-6 pb-4">
          <section className="flex flex-col gap-2">
            <h4 className="text-sm font-semibold">확인 방법</h4>
            <p>{rule.howTo}</p>
          </section>

          <section className="flex flex-col gap-2">
            <h4 className="text-sm font-semibold">도구가 찾은 확인 후보</h4>
            {findings.length === 0 ? (
              <p className="text-sm text-muted-foreground">찾은 후보가 없습니다.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {findings.map((f) => (
                  <li key={f.id}>
                    <Link href={`/scans/${scanId}/pages/${f.pageId}`} className="inline-flex min-h-11 items-center font-mono text-[13px] break-all underline underline-offset-4 hover:no-underline md:min-h-9">
                      {f.pageTarget}
                    </Link>
                    <span className="ml-2 text-sm text-muted-foreground">({f.selector})</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <fieldset className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend className="text-sm font-semibold">결과 선택</legend>
              {/* 저장 상태: 읽어 주되 눈에 띄는 변화(점멸)는 없다 */}
              <span aria-live="polite" className={st === "error" ? "flex items-center gap-2 text-sm text-destructive" : "text-sm text-muted-foreground"}>
                {st === "error" && <AlertCircle className="size-4" aria-hidden="true" />}
                {STATUS_TEXT[st]}
                {st === "error" && (
                  <Button type="button" variant="outline" onClick={() => manual.retry(rule.no)}>
                    다시 저장
                  </Button>
                )}
              </span>
            </div>
            <RadioGroup name={`res-${rule.no}`} value={check.result} onValueChange={(v) => manual.setResult(rule.no, v as (typeof RESULTS)[number])} className="grid gap-3 sm:grid-cols-4">
              {RESULTS.map((r) => (
                <RadioChoice key={r} id={`${id}-${r}`} value={r}>
                  {r}
                </RadioChoice>
              ))}
            </RadioGroup>
          </fieldset>

          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-memo`}>메모</Label>
            <Textarea id={`${id}-memo`} name={`memo-${rule.no}`} rows={2} autoComplete="off" placeholder="확인한 내용이나 담당자 전달 사항을 입력하세요" value={check.memo} onChange={(e) => manual.setMemo(rule.no, e.target.value)} />
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
