import { chromium, type Browser, type BrowserContext } from "playwright";
import type { ProjectFormValues } from "@/lib/project-form";
import type { Finding, RuleResult, ScanPage } from "@/lib/types";
import { aggregate, duplicateTitles, type PageAnalysis } from "./aggregate";
import { analyzePage } from "./analyze-page";
import { boardKey, isExcluded, looksNonHtml, normalizeLink, splitLines } from "./crawl";
import { GuardError, assertAllowedUrl, isRequestAllowed } from "./guard";
import { createFolderSite } from "./folder-site";
import { IMPLEMENTED } from "./rules";

export const USER_AGENT = "WhatoolsA11yScanner/0.1 (KWCAG 2.2 사전 점검 도구)";
const PAGE_DELAY_MS = 1000; // 대상 사이트에 부담을 주지 않도록 페이지 사이에 두는 간격(설계 v0.2 6장)
const SHOT_MAX_HEIGHT = 6000;
const DOC_EXT = /\.(pdf|hwpx?|docx?|xlsx?|pptx?|zip|rar|7z)$/i;

export interface ScanInput {
  values: ProjectFormValues;
  allowedHosts: string[];
  folderRootPath?: string;
}

export interface ScanProgress {
  status: "수집 중" | "분석 중";
  donePages: number;
  totalPages: number;
}

export interface ScanHooks {
  onProgress(p: ScanProgress): void | Promise<void>;
  shouldCancel(): boolean | Promise<boolean>;
}

export interface ScanOutput {
  cancelled: boolean;
  /** 저장용 페이지: 화면에 보여 줄 줄 목록(source)은 읽을 때 원본 HTML에서 만들므로 여기서는 원본 글자를 그대로 담는다 */
  pages: (Omit<ScanPage, "source"> & { source: string; shotBuffer: Buffer | null })[];
  findings: Finding[];
  results: RuleResult[];
  uncollected: { target: string; reason: string }[];
  /** 허용되지 않아 막은 요청. 사이트가 다른 서버·포트에서 데이터를 가져오면 화면이 달라져 결과가 부정확할 수 있다 */
  blocked: { host: string; count: number }[];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 점검할 사이트를 열어 규칙을 적용한다. 사이트를 여는 모든 요청에 SSRF 방어를 적용한다. */
export async function runScan(input: ScanInput, hooks: ScanHooks): Promise<ScanOutput> {
  const { values, allowedHosts } = input;
  let folderSite: Awaited<ReturnType<typeof createFolderSite>> | undefined;
  const starts: URL[] = [];
  if (values.targetType === "주소") {
    for (const raw of values.startUrls.map((u) => u.trim()).filter(Boolean)) starts.push(await assertAllowedUrl(raw, allowedHosts));
  } else {
    if (!input.folderRootPath) throw new GuardError("프로젝트의 허용 폴더를 찾을 수 없습니다. 설정에서 폴더를 다시 등록해 주세요.");
    folderSite = await createFolderSite(input.folderRootPath, values.subPath);
    const files = values.startMode === "all" ? folderSite.listHtml(Number(values.maxPages)) : values.entryFiles.map((f) => f.trim()).filter(Boolean);
    for (const rel of files) starts.push(new URL(folderSite.urlFor(rel)));
  }
  if (starts.length === 0) {
    await folderSite?.close();
    throw new GuardError("시작 주소가 없습니다.");
  }
  const origins = new Set(starts.map((u) => u.origin));

  const maxDepth = Number(values.maxDepth);
  const maxPages = Number(values.maxPages);
  const waitMs = Number(values.waitSeconds) * 1000;
  const boardLimit = Number(values.sameBoardPages);
  const exclude = splitLines(values.excludePatterns);
  const priority = splitLines(values.priorityUrls);

  const queue: { url: string; depth: number }[] = [];
  const seen = new Set<string>();
  const board = new Map<string, number>();
  const uncollected: ScanOutput["uncollected"] = [];
  const displayTarget = (url: string) => folderSite ? folderSite.relativeFor(url) : url;

  const enqueue = (url: string, depth: number, front = false) => {
    if (seen.has(url)) return;
    seen.add(url);
    (front ? queue.unshift.bind(queue) : queue.push.bind(queue))({ url, depth });
  };
  for (const u of starts) enqueue(u.toString().replace(/#.*$/, ""), 0);
  for (const p of priority.reverse()) {
    try {
      const u = new URL(p, starts[0]);
      if (origins.has(u.origin)) enqueue(u.toString().replace(/#.*$/, ""), 0, true);
    } catch {
      /* 잘못된 우선 주소는 무시 */
    }
  }

  let browser: Browser;
  try { browser = await chromium.launch({ channel: "chrome", headless: true }); }
  catch (error) { await folderSite?.close(); throw error; }
  const dnsCache = new Map<string, boolean>();
  const blocked = new Map<string, number>();
  try {
    const context: BrowserContext = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      locale: "ko-KR",
      userAgent: USER_AGENT,
      acceptDownloads: false,
      serviceWorkers: "block",
    });
    // 페이지가 여는 모든 요청(하위 자원·리다이렉트 포함)이 사설망으로 가지 않게 막는다
    await context.route("**/*", async (route) => {
      const requestUrl = route.request().url();
      const isLocalFolderRequest = !!folderSite && (() => { try { return new URL(requestUrl).origin === folderSite!.origin; } catch { return false; } })();
      if (isLocalFolderRequest || (!folderSite && await isRequestAllowed(requestUrl, allowedHosts, undefined, dnsCache))) await route.continue();
      else {
        try {
          const h = new URL(route.request().url()).host;
          blocked.set(h, (blocked.get(h) ?? 0) + 1);
        } catch {
          /* 주소를 읽을 수 없는 요청은 기록하지 않는다 */
        }
        await route.abort("blockedbyclient");
      }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(waitMs);

    const pages: ScanOutput["pages"] = [];
    const analyses: PageAnalysis[] = [];
    const allFindings: Finding[] = [];
    let findingSeq = 0;
    let cancelled = false;

    while (queue.length > 0 && pages.length < maxPages) {
      if (await hooks.shouldCancel()) {
        cancelled = true;
        break;
      }
      const { url, depth } = queue.shift()!;
      await hooks.onProgress({ status: pages.length === 0 ? "수집 중" : "분석 중", donePages: pages.length, totalPages: Math.min(maxPages, pages.length + queue.length + 1) });

      let resp;
      try {
        resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: waitMs });
        await page.waitForLoadState("networkidle", { timeout: Math.min(waitMs, 10000) }).catch(() => undefined);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        const reason = /Timeout/i.test(msg) ? `응답 시간 초과 (${values.waitSeconds}초)` : /Download is starting/i.test(msg) ? "HTML 문서 아님 (파일 내려받기)" : "페이지를 열 수 없음";
        uncollected.push({ target: displayTarget(url), reason });
        await sleep(PAGE_DELAY_MS);
        continue;
      }
      if (!resp) {
        uncollected.push({ target: displayTarget(url), reason: "응답 없음" });
        continue;
      }
      const type = resp.headers()["content-type"] ?? "";
      if (resp.status() >= 400) {
        uncollected.push({ target: displayTarget(url), reason: `HTTP ${resp.status()}` });
        await sleep(PAGE_DELAY_MS);
        continue;
      }
      if (!/html/i.test(type)) {
        uncollected.push({ target: displayTarget(url), reason: `HTML 문서 아님 (${type.split(";")[0] || "알 수 없음"})` });
        await sleep(PAGE_DELAY_MS);
        continue;
      }
      await page.waitForTimeout(500); // 스크립트가 화면을 그릴 시간

      const source = await resp.text();
      const analysis = await analyzePage(page, source);
      const pageId = `pg-${pages.length + 1}`;
      const found: Finding[] = analysis.findings.map((f) => ({ ...f, id: `f${++findingSeq}`, pageId }));
      allFindings.push(...found);
      analyses.push({ pageId, title: analysis.info.title, findings: found, outcomes: analysis.outcomes });

      // 스크린샷: 너무 긴 페이지는 위쪽 SHOT_MAX_HEIGHT까지만 저장한다. 위치 표시는 이 안에 있는 것만 쓴다.
      let shotBuffer: Buffer | null = null;
      let shot: ScanPage["shot"];
      try {
        const h = Math.min(analysis.info.height, SHOT_MAX_HEIGHT);
        shotBuffer = await page.screenshot({ type: "jpeg", quality: 55, fullPage: true, clip: { x: 0, y: 0, width: 1280, height: h } });
        shot = { w: 1280, h };
      } catch {
        shotBuffer = null;
      }
      pages.push({
        id: pageId,
        target: displayTarget(url),
        title: analysis.info.title || "(제목 없음)",
        httpStatus: resp.status(),
        checkedAt: new Date().toISOString(),
        source,
        shotBuffer,
        ...(shot ? { shot } : {}),
      });
      await hooks.onProgress({ status: "분석 중", donePages: pages.length, totalPages: Math.min(maxPages, pages.length + queue.length) });

      // 다음 페이지 찾기
      if (depth < maxDepth && values.startMode !== "all") {
        const hrefs = (await page.evaluate("[...document.querySelectorAll('a[href]')].map((a) => a.href)")) as string[];
        for (const href of hrefs) {
          const n = normalizeLink(href, url, new URL(url).origin);
          if (!n || seen.has(n)) continue;
          if (isExcluded(n, exclude, values.excludeIncludeSub)) continue;
          if (looksNonHtml(n)) {
            if (DOC_EXT.test(new URL(n).pathname) && !uncollected.some((u) => u.target === displayTarget(n))) uncollected.push({ target: displayTarget(n), reason: `HTML 문서 아님 (${new URL(n).pathname.split(".").pop()?.toUpperCase()} 파일)` });
            seen.add(n);
            continue;
          }
          const key = boardKey(n);
          const count = board.get(key) ?? 0;
          if (boardLimit > 0 && count >= boardLimit) continue; // 같은 게시판형 페이지는 정해진 수까지만
          board.set(key, count + 1);
          enqueue(n, depth + 1);
        }
      }
      if (queue.length > 0 && pages.length < maxPages) await sleep(PAGE_DELAY_MS);
    }

    // 6.4.2: 같은 제목을 쓰는 페이지는 모두 위반
    const dups = duplicateTitles(analyses);
    for (const a of analyses) {
      const n = dups.get(a.pageId);
      if (!n) continue;
      const f: Finding = {
        id: `f${++findingSeq}`, pageId: a.pageId, ruleNo: "6.4.2", verdict: "위반", line: 0, selector: "title", snippet: `<title>${a.title}</title>`,
        message: `다른 ${n - 1}개 페이지와 페이지 제목이 같습니다. 페이지마다 서로 다른 제목을 써 주세요.`,
      };
      a.findings.push(f);
      a.outcomes["6.4.2"] = "fail";
      allFindings.push(f);
    }

    const results = aggregate(analyses, IMPLEMENTED);
    const blockedList = [...blocked].map(([host, count]) => ({ host, count })).sort((a, b) => b.count - a.count).slice(0, 10);
    return { cancelled, pages, findings: allFindings, results, uncollected, blocked: blockedList };
  } finally {
    await browser.close();
    await folderSite?.close();
  }
}

