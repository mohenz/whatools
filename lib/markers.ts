export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Marker {
  n: number;
  label: string;
  x: number; // 스크린샷 대비 %
  y: number;
  w: number;
  h: number;
}

/** 페이지 좌표(px)의 요소 상자를 스크린샷 위의 % 좌표로 바꾼다. 저장된 스크린샷 밖이거나 크기가 없으면 null */
export function boxToMarker(n: number, label: string, box: Box | undefined, shot: { w: number; h: number } | undefined): Marker | null {
  if (!box || !shot || shot.w <= 0 || shot.h <= 0) return null;
  if (box.w <= 0 || box.h <= 0 || box.x >= shot.w || box.y >= shot.h || box.x + box.w <= 0 || box.y + box.h <= 0) return null;
  const x = Math.max(0, box.x);
  const y = Math.max(0, box.y);
  const w = Math.min(box.w - (x - box.x), shot.w - x);
  const h = Math.min(box.h - (y - box.y), shot.h - y);
  const pct = (v: number, total: number) => Math.round((v / total) * 10000) / 100;
  return { n, label, x: pct(x, shot.w), y: pct(y, shot.h), w: Math.max(pct(w, shot.w), 0.5), h: Math.max(pct(h, shot.h), 0.5) };
}
