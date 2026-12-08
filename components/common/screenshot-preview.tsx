import Image from "next/image";
import type { Marker } from "@/lib/markers";

// 위반 위치는 색이 아니라 "번호 + 점선 테두리"로 표시한다(KWCAG 5.4.1).
export function ScreenshotPreview({ src, size, title, markers }: { src: string; size: { w: number; h: number }; title: string; markers: Marker[] }) {
  return (
    <figure className="flex flex-col gap-3">
      <div className="relative w-full overflow-hidden rounded-md border bg-card">
        <Image src={src} width={size.w} height={size.h} unoptimized alt={`${title} 스크린샷${markers.length ? `. ${markers.map((m) => `번호 ${m.n}: ${m.label}`).join(", ")}` : ""}`} className="h-auto w-full" />
        {markers.map((m) => (
          <div key={m.n} className="absolute border-2 border-dashed border-foreground" style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, height: `${m.h}%` }}>
            <span className="absolute -top-3 -left-3 inline-flex size-6 items-center justify-center rounded-full border-2 border-background bg-foreground text-xs font-bold text-background" data-numeric>
              {m.n}
            </span>
          </div>
        ))}
      </div>
      {markers.length > 0 && (
        <figcaption className="flex flex-col gap-1 text-sm text-muted-foreground">
          {markers.map((m) => (
            <span key={m.n} data-numeric className="break-all">
              [{m.n}] {m.label}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}
