import { Skeleton } from "@/components/ui/skeleton";

// Bloom 5.1: 로딩 상태는 한국어 문구 + 행 모양 Skeleton
export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">불러오는 중…</p>
      <Skeleton className="h-11 w-full max-w-md" />
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </div>
  );
}
