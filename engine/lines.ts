/**
 * 렌더링된 요소(`outerHTML`)가 원본 소스의 몇 번째 줄인지 찾는다.
 * 브라우저가 속성 따옴표·공백을 정리하므로 공백을 접어서 비교하고, 못 찾으면 id·클래스로 다시 찾는다.
 * JS가 만든 요소처럼 소스에 없으면 0(알 수 없음)을 돌려준다.
 */
export function locateLine(source: string, snippet: string): number {
  if (!source || !snippet) return 0;
  // 소스를 공백 하나로 접으면서 접힌 글자마다 원래 줄 번호를 기록한다
  let folded = "";
  const lineAt: number[] = [];
  let line = 1;
  let prevSpace = false;
  for (const ch of source) {
    if (ch === "\n") line += 1;
    const isSpace = /\s/.test(ch);
    if (isSpace && prevSpace) continue;
    folded += isSpace ? " " : ch;
    lineAt.push(line);
    prevSpace = isSpace;
  }
  const open = snippet.slice(0, snippet.indexOf(">") + 1).replace(/\s+/g, " ");
  const q = (s: string) => [s, s.replace(/"/g, "'")];
  const count = (needle: string) => folded.split(needle).length - 1;

  // 1) 열린 태그 전체가 소스에 있으면 그 줄(같은 태그가 여럿이면 첫 번째)
  if (open.length > 1) {
    for (const n of q(open.length > 120 ? open.slice(0, 120) : open)) {
      const idx = folded.indexOf(n);
      if (idx >= 0) return lineAt[idx];
    }
  }
  // 2) 보조 단계는 소스에서 **딱 한 번** 나타날 때만 인정한다. 같은 class·첫 속성을 쓰는 다른 요소를 잘못 가리키느니 모른다고 하는 게 낫다.
  //    (스크립트가 만든 요소는 소스에 없는데 같은 class의 다른 요소가 있으면 엉뚱한 줄이 나온다)
  const needles: string[] = [];
  const id = /\sid="([^"]+)"/.exec(open)?.[1];
  if (id) needles.push(`id="${id}"`, `id='${id}'`);
  // 따옴표 없는 속성(width=10)처럼 브라우저가 정리한 부분을 피하려고 태그 이름 + 첫 속성까지만도 비교한다
  const head = /^<[^\s>]+\s+[^\s>]+/.exec(open)?.[0];
  if (head) needles.push(...q(head));
  const tag = /^<([a-zA-Z0-9-]+)/.exec(open)?.[1];
  const cls = /\sclass="([^"]+)"/.exec(open)?.[1];
  if (tag && cls) needles.push(...q(`<${tag} class="${cls}"`));
  for (const n of needles) {
    if (count(n) === 1) return lineAt[folded.indexOf(n)];
  }
  return 0;
}
