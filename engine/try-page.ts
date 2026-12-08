// 개발용: 한 페이지를 열어 규칙 결과를 항목별로 묶어 콘솔에 찍는다. 사용: npx tsx engine/try-page.ts <url>
import { chromium } from "playwright";
import { analyzePage } from "./analyze-page";

const url = process.argv[2];
const browser = await chromium.launch({ channel: "chrome", headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "ko-KR" });
const page = await ctx.newPage();
const resp = await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
const source = await resp!.text();
await page.waitForTimeout(500);
const r = await analyzePage(page, source);
console.log("제목:", r.info.title, `| ${r.info.width}×${r.info.height}`);
console.log("항목별 결과:", JSON.stringify(r.outcomes));
const by = new Map<string, typeof r.findings>();
for (const f of r.findings) by.set(f.ruleNo, [...(by.get(f.ruleNo) ?? []), f]);
for (const [no, list] of [...by].sort()) {
  const fail = list.filter((f) => f.verdict === "위반").length;
  console.log(`\n[${no}] 위반 ${fail} · 수동확인 ${list.length - fail}`);
  for (const f of list.slice(0, 2)) console.log(`   - 줄${f.line || "-"} ${f.selector.slice(0, 60)}\n     ${f.message.slice(0, 140)}`);
}
await browser.close();
