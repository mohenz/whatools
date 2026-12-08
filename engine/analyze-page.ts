import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type { Page } from "playwright";
import { outcomeOf, type PageOutcome } from "./aggregate";
import { checkMarkup } from "./html-check";
import { locateLine } from "./lines";
import { IMPLEMENTED } from "./rules";
import type { RawFinding } from "./types";

const INPAGE = fs.readFileSync(path.join(import.meta.dirname, "inpage", "a11y.js"), "utf8");
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const PER_RULE_CAP = 20; // 한 페이지에서 한 항목의 발견은 20건까지만 남기고 나머지는 개수로 알린다
const MAX_TAB_STOPS = 60;

export interface PageAnalysisResult {
  findings: RawFinding[];
  outcomes: Record<string, PageOutcome>;
  info: { title: string; width: number; height: number };
}

interface AxeNode {
  target: string;
  html: string;
  data: { fgColor?: string; bgColor?: string; contrastRatio?: number; expectedContrastRatio?: string; messageKey?: string } | null;
  box: { x: number; y: number; w: number; h: number } | null;
}

// axe-core에서는 명도 대비만 쓴다(5.4.3). 나머지는 직접 만든 규칙이다.
const AXE_EXPR = `axe.run(document, { runOnly: { type: 'rule', values: ['color-contrast'] }, resultTypes: ['violations', 'incomplete', 'passes'] }).then((r) => {
  const pick = (n) => {
    let box = null;
    try { const el = document.querySelector(n.target[n.target.length - 1]); if (el) { const b = el.getBoundingClientRect(); box = { x: Math.round(b.left + scrollX), y: Math.round(b.top + scrollY), w: Math.round(b.width), h: Math.round(b.height) }; } } catch (e) {}
    return { target: n.target.join(' '), html: n.html, data: (n.any[0] && n.any[0].data) || (n.none[0] && n.none[0].data) || null, box };
  };
  return { violations: r.violations.flatMap((v) => v.nodes.map(pick)), incomplete: r.incomplete.flatMap((v) => v.nodes.map(pick)), passes: r.passes.reduce((n, v) => n + v.nodes.length, 0) };
})`;

function capPerRule(findings: RawFinding[]): RawFinding[] {
  const byRule = new Map<string, RawFinding[]>();
  for (const f of findings) byRule.set(f.ruleNo, [...(byRule.get(f.ruleNo) ?? []), f]);
  const out: RawFinding[] = [];
  for (const list of byRule.values()) {
    const kept = list.slice(0, PER_RULE_CAP);
    if (list.length > PER_RULE_CAP) {
      const last = kept[kept.length - 1];
      kept[kept.length - 1] = { ...last, message: `${last.message} (이 페이지에서 ${list.length - PER_RULE_CAP}건이 더 있어 생략했습니다.)` };
    }
    out.push(...kept);
  }
  return out;
}

export async function analyzePage(page: Page, source: string): Promise<PageAnalysisResult> {
  await page.addScriptTag({ content: INPAGE });
  const collected = (await page.evaluate("window.__a11y.collect()")) as {
    findings: RawFinding[];
    applicable: Record<string, boolean>;
    info: { title: string; width: number; height: number };
  };
  const findings: RawFinding[] = collected.findings.map((f) => ({ ...f, line: 0 }));
  const applicable = { ...collected.applicable };

  // 5.4.3 텍스트 콘텐츠의 명도 대비 (axe-core)
  await page.addScriptTag({ content: AXE });
  const axe = (await page.evaluate(AXE_EXPR)) as { violations: AxeNode[]; incomplete: AxeNode[]; passes: number };
  applicable["5.4.3"] = axe.violations.length + axe.incomplete.length + axe.passes > 0;
  for (const n of axe.violations) {
    const d = n.data ?? {};
    findings.push({
      ruleNo: "5.4.3",
      verdict: "위반",
      line: 0,
      selector: n.target,
      snippet: n.html,
      message: `글자색 ${d.fgColor ?? "?"}, 배경색 ${d.bgColor ?? "?"}의 명도 대비가 ${d.contrastRatio ?? "?"}:1입니다. ${d.expectedContrastRatio ?? "4.5:1"} 이상으로 높여 주세요.`,
      ...(n.box ? { box: n.box } : {}),
    });
  }
  // 계산하지 못한 요소는 원인별로 묶어 한 건으로 남긴다(요소마다 하나씩 쏟아내지 않는다)
  const REASON: Record<string, string> = {
    bgGradient: "배경이 그라데이션이라",
    bgImage: "배경이 이미지라",
    imgNode: "배경이 이미지라",
    bgOverlap: "다른 요소에 가려져 있어",
    elmPartiallyObscured: "다른 요소에 가려져 있어",
    pseudoContent: "가상 요소(::before 등)라",
  };
  const groups = new Map<string, AxeNode[]>();
  for (const n of axe.incomplete) {
    const reason = REASON[n.data?.messageKey ?? ""] ?? "배경을 알 수 없어";
    groups.set(reason, [...(groups.get(reason) ?? []), n]);
  }
  for (const [reason, nodes] of groups) {
    const first = nodes[0];
    findings.push({
      ruleNo: "5.4.3",
      verdict: "수동확인",
      line: 0,
      selector: first.target,
      snippet: first.html,
      message: `${reason} 명도 대비를 자동으로 계산하지 못한 요소가 ${nodes.length}개 있습니다(첫 요소를 표시). 글자와 배경의 대비가 4.5:1 이상인지 직접 확인해 주세요.`,
      ...(first.box ? { box: first.box } : {}),
    });
  }

  // 6.1.2 초점 이동과 표시: 실제로 Tab 키를 눌러 초점 표시가 생기는지 본다
  const focusables = (await page.evaluate("window.__a11y.prepareFocus()")) as number;
  applicable["6.1.2"] = focusables > 0;
  if (focusables > 0) {
    await page.evaluate("document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0)");
    const seen = new Set<string>();
    for (let i = 0; i < Math.min(MAX_TAB_STOPS, focusables); i++) {
      await page.keyboard.press("Tab");
      await page.waitForTimeout(40);
      const a = (await page.evaluate("window.__a11y.checkActive()")) as { skip?: boolean; id?: string; changed?: boolean; selector?: string; snippet?: string; box?: RawFinding["box"] } | null;
      if (!a) break;
      if (a.skip) continue;
      if (a.id && seen.has(a.id)) break;
      if (a.id) seen.add(a.id);
      if (!a.changed) {
        findings.push({ ruleNo: "6.1.2", verdict: "위반", line: 0, selector: a.selector ?? "", snippet: a.snippet ?? "", message: "키보드로 초점을 받아도 눈에 보이는 표시가 없습니다. 초점 표시(outline 등)를 추가해 주세요.", ...(a.box ? { box: a.box } : {}) });
      }
    }
  }

  // 8.1.1 마크업 오류 방지: 받은 원본 소스 기준
  findings.push(...(await checkMarkup(source)));

  // DOM에서 찾은 발견은 소스에서 줄 번호를 찾는다(JS가 만든 요소는 0 = 알 수 없음)
  const located = findings.map((f) => (f.line > 0 ? f : { ...f, line: locateLine(source, f.snippet) }));
  const capped = capPerRule(located);

  const outcomes: Record<string, PageOutcome> = {};
  for (const no of IMPLEMENTED) {
    outcomes[no] = outcomeOf(capped.filter((f) => f.ruleNo === no), applicable[no] ?? true);
  }
  return { findings: capped, outcomes, info: collected.info };
}
