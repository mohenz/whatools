/** 원본 HTML에서 화면에 보여 줄 줄 목록을 만든다. 짧으면 전체, 길면 확인할 줄 앞뒤 2줄씩만(겹치면 합친다) */
export function sourceWindows(html: string, marked: number[], context = 2, fullLimit = 300): { line: number; text: string }[] {
  const lines = html.split(/\r?\n/);
  const clip = (t: string) => (t.length > 400 ? `${t.slice(0, 400)}…` : t.replace(/\s+$/, ""));
  if (lines.length <= fullLimit) return lines.map((text, i) => ({ line: i + 1, text: clip(text) }));
  const keep = new Set<number>();
  for (const m of marked) {
    if (m < 1) continue;
    for (let n = Math.max(1, m - context); n <= Math.min(lines.length, m + context); n++) keep.add(n);
  }
  return [...keep].sort((a, b) => a - b).map((n) => ({ line: n, text: clip(lines[n - 1]) }));
}
