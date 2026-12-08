import { Ban, CircleCheck, CircleX, Clock, Eye, Folder, Globe, Loader2, Minus, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { RuleMode, ScanStatus, TargetType, Verdict } from "@/lib/types";

// 상태는 색만으로 구분하지 않는다: 아이콘 + 한국어 글자 + 의미 토큰 (Bloom 8·9장, KWCAG 5.4.1)
const VERDICT = {
  준수: { variant: "success", Icon: CircleCheck },
  위반: { variant: "destructive", Icon: CircleX },
  수동확인: { variant: "info", Icon: Eye },
  해당없음: { variant: "outline", Icon: Minus },
} as const;

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const { variant, Icon } = VERDICT[verdict];
  return (
    <Badge variant={variant} className="h-6 px-2.5">
      <Icon aria-hidden="true" data-icon="inline-start" />
      {verdict}
    </Badge>
  );
}

export function ModeBadge({ mode }: { mode: RuleMode }) {
  return (
    <Badge variant="outline" className="h-6 px-2.5">
      {mode}
    </Badge>
  );
}

export function AdvisoryBadge() {
  return (
    <Badge variant="warning" className="h-6 px-2.5">
      <TriangleAlert aria-hidden="true" data-icon="inline-start" />
      권고
    </Badge>
  );
}

export function TargetBadge({ type }: { type: TargetType }) {
  const Icon = type === "주소" ? Globe : Folder;
  return (
    <Badge variant="outline" className="h-6 px-2.5">
      <Icon aria-hidden="true" data-icon="inline-start" />
      {type}
    </Badge>
  );
}

const SCAN_STATUS = {
  대기: { variant: "outline", Icon: Clock, spin: false },
  "수집 중": { variant: "info", Icon: Loader2, spin: true },
  "분석 중": { variant: "info", Icon: Loader2, spin: true },
  완료: { variant: "success", Icon: CircleCheck, spin: false },
  실패: { variant: "destructive", Icon: CircleX, spin: false },
  취소: { variant: "outline", Icon: Ban, spin: false },
} as const;

export function ScanStatusBadge({ status }: { status: ScanStatus }) {
  const { variant, Icon, spin } = SCAN_STATUS[status];
  return (
    <Badge variant={variant} className="h-6 px-2.5">
      <Icon aria-hidden="true" data-icon="inline-start" className={spin ? "animate-spin" : undefined} />
      {status}
    </Badge>
  );
}
