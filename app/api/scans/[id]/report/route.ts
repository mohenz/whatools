import { getScan, listAllFindings, listManualChecks, listPages } from "@/server/repo";
import { itemVerdict, summarize } from "@/lib/verdict";

type Format = "html" | "csv" | "json";
const HTML_ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escHtml = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => HTML_ENTITIES[c]);
const csvCell = (s: unknown) => {
  let value = String(s ?? "");
  if (/^\s*[=+\-@]/.test(value)) value = `'${value}`;
  return `"${value.replace(/"/g, '""')}"`;
};

export async function GET(request: Request, ctx: RouteContext<"/api/scans/[id]/report">) {
  const { id } = await ctx.params;
  const format = new URL(request.url).searchParams.get("format") as Format | null;
  if (!format || !["html", "csv", "json"].includes(format)) return Response.json({ message: "지원하지 않는 보고서 형식입니다." }, { status: 400 });
  const record = await getScan(id);
  if (!record) return Response.json({ message: "점검 결과를 찾을 수 없습니다." }, { status: 404 });
  const [pages, findings, manual] = await Promise.all([listPages(id), listAllFindings(id), listManualChecks(id)]);
  const summary = summarize(record.scan.results);
  const report = { generatedAt: new Date().toISOString(), project: record.project, scan: record.scan, summary, pages, findings, manualChecks: manual };
  const filename = `whatools-${id}.${format}`;
  const headers = { "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" };

  if (format === "json") return new Response(JSON.stringify(report, null, 2), { headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });
  if (format === "csv") {
    const rows: unknown[][] = [["구분", "검사항목", "판정", "위반 페이지", "수동확인 페이지", "준수 페이지", "페이지", "줄", "선택자", "내용", "수동 점검 메모"]];
    for (const result of record.scan.results) rows.push(["결과 요약", result.ruleNo, itemVerdict(result), result.fail, result.manual, result.pass, "", "", "", "", ""]);
    for (const finding of findings) {
      const page = pages.find((p) => p.id === finding.pageId);
      rows.push(["발견", finding.ruleNo, finding.verdict, "", "", "", page?.target ?? finding.pageId, finding.line || "", finding.selector, finding.message, ""]);
    }
    for (const check of manual) rows.push(["수동 점검", check.ruleNo, check.result, "", "", "", "", "", "", "", check.memo]);
    const body = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
    return new Response(body, { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" } });
  }
  const findingRows = findings.map((finding) => {
    const page = pages.find((p) => p.id === finding.pageId);
    return `<tr><td>${escHtml(finding.ruleNo)}</td><td>${escHtml(finding.verdict)}</td><td>${escHtml(page?.target ?? finding.pageId)}</td><td>${escHtml(finding.line || "- ")}</td><td>${escHtml(finding.message)}</td><td><code>${escHtml(finding.snippet)}</code></td></tr>`;
  }).join("");
  const manualRows = manual.map((check) => `<tr><td>${escHtml(check.ruleNo)}</td><td>${escHtml(check.result)}</td><td>${escHtml(check.memo)}</td></tr>`).join("");
  const resultRows = record.scan.results.map((r) => `<tr><td>${escHtml(r.ruleNo)}</td><td>${escHtml(itemVerdict(r))}</td><td>${r.fail}</td><td>${r.manual}</td><td>${r.pass}</td></tr>`).join("");
  const html = `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>웹 접근성 점검 보고서 - ${escHtml(record.project.name)}</title><style>body{font:15px/1.6 system-ui,sans-serif;max-width:1100px;margin:32px auto;padding:0 20px;color:#111}table{width:100%;border-collapse:collapse;margin:16px 0 32px}th,td{text-align:left;vertical-align:top;border:1px solid #999;padding:8px}code{white-space:pre-wrap;overflow-wrap:anywhere}h1{font-size:1.6rem}h2{margin-top:2rem}</style><body><h1>웹 접근성 점검 보고서</h1><p>프로젝트: ${escHtml(record.project.name)}<br>점검 ID: ${escHtml(id)}<br>점검일: ${escHtml(record.scan.startedAt ?? "-")}<br>수집 페이지: ${pages.length}쪽</p><h2>요약</h2><p>준수율: ${summary.rate == null ? "판정 없음" : `${summary.rate}%`} · 위반 ${summary.counts.위반}개 항목 · 수동확인 ${summary.counts.수동확인}개 항목 · 준수 ${summary.counts.준수}개 항목</p><table><thead><tr><th>검사항목</th><th>판정</th><th>위반 페이지</th><th>수동확인 페이지</th><th>준수 페이지</th></tr></thead><tbody>${resultRows}</tbody></table><h2>발견 사항</h2><table><thead><tr><th>항목</th><th>판정</th><th>페이지</th><th>줄</th><th>안내</th><th>요소</th></tr></thead><tbody>${findingRows || '<tr><td colspan="6">기록된 발견 사항이 없습니다.</td></tr>'}</tbody></table><h2>수동 점검 기록</h2><table><thead><tr><th>항목</th><th>판정</th><th>메모</th></tr></thead><tbody>${manualRows || '<tr><td colspan="3">수동 점검 기록이 없습니다.</td></tr>'}</tbody></table><h2>수집하지 못한 대상</h2><ul>${record.scan.uncollected.map((u) => `<li>${escHtml(u.target)} — ${escHtml(u.reason)}</li>`).join("") || "<li>없음</li>"}</ul><p>일부 기준은 사람의 판단이 필요한 참고 결과이며 공식 인증 판정이 아닙니다.</p></body></html>`;
  return new Response(html, { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}
