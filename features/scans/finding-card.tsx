"use client";

import { Maximize2 } from "lucide-react";
import { AdvisoryBadge, VerdictBadge } from "@/components/common/badges";
import { CodeBlock } from "@/components/common/code-block";
import { ScreenshotPreview } from "@/components/common/screenshot-preview";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { FindingView } from "@/lib/item-view";
import { boxToMarker } from "@/lib/markers";

export function FindingCard({ scanId, finding, advisory, number }: { scanId: string; finding: FindingView; advisory?: boolean; number: number }) {
  const marker = boxToMarker(number, finding.selector, finding.box, finding.shot);
  return (
    <li className="flex flex-col gap-3 rounded-lg border bg-card shadow-xs p-4">
      <div className="flex flex-wrap items-center gap-2">
        <VerdictBadge verdict={finding.verdict} />
        {advisory && finding.verdict === "위반" && <AdvisoryBadge />}
        <span className="text-sm text-muted-foreground" data-numeric>
          {finding.line > 0 ? `줄 ${finding.line}` : "스크립트가 만든 요소(줄 없음)"}
        </span>
      </div>
      <p>{finding.message}</p>
      <p className="font-mono text-[13px] leading-5 break-all text-muted-foreground">{finding.selector}</p>
      <CodeBlock code={finding.snippet} />
      {marker && finding.shot && (
        <div>
          <Dialog>
            <DialogTrigger asChild>
              <Button type="button" variant="outline">
                <Maximize2 aria-hidden="true" data-icon="inline-start" />
                스크린샷 확대 보기 (표시 번호 {number})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
              <DialogHeader>
                <DialogTitle>위반 위치 스크린샷 (번호 {number})</DialogTitle>
                <DialogDescription className="font-mono text-[13px] break-all">{finding.selector}</DialogDescription>
              </DialogHeader>
              <ScreenshotPreview src={`/api/scans/${scanId}/pages/${finding.pageId}/screenshot`} size={finding.shot} title={finding.pageTarget} markers={[marker]} />
            </DialogContent>
          </Dialog>
        </div>
      )}
    </li>
  );
}
