// 점검 작업기: 대기열의 점검을 하나씩 가져와 사이트를 열어 규칙을 적용하고 결과를 저장한다.
// 웹 앱과 별도 프로세스로 돌린다(설계 v0.2 2장). 실행: npm run worker
import { runScan } from "@/engine/scan";
import { GuardError } from "@/engine/guard";
import type { Scan } from "@/lib/types";
import * as store from "@/server/store";

const POLL_MS = 2000;
const STALE_MS = 90_000; // 이 시간 동안 소식이 없는 진행 중 점검은 멈춘 것으로 본다(설계 v0.2 3장)
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const log = (msg: string) => console.log(`[${new Date().toLocaleTimeString("ko-KR")}] ${msg}`);

function update(scan: Scan, patch: Partial<Scan>): Scan {
  const next = { ...scan, ...patch, heartbeatAt: new Date().toISOString() };
  store.writeScan(next);
  return next;
}

/** 작업기가 죽어서 진행 중으로 남은 점검을 실패로 정리한다(자동 재시도는 하지 않는다) */
function failStale() {
  for (const id of store.listScanIds()) {
    const s = store.readScan(id);
    if (!s || !["수집 중", "분석 중"].includes(s.status)) continue;
    const last = s.heartbeatAt ? Date.parse(s.heartbeatAt) : 0;
    if (Date.now() - last > STALE_MS) {
      store.writeScan({ ...s, status: "실패", error: "점검 중 작업기가 멈췄습니다. 다시 점검해 주세요." });
      log(`${id}: 멈춘 점검을 실패로 정리했습니다.`);
    }
  }
}

async function processScan(scanId: string) {
  let scan = store.readScan(scanId);
  if (!scan) return;
  const project = store.readProjects().find((p) => p.id === scan!.projectId);
  if (!project) {
    update(scan, { status: "실패", error: "프로젝트를 찾을 수 없습니다." });
    return;
  }
  log(`${scanId}: 점검 시작 (${project.values.name})`);
  scan = update(scan, { status: "수집 중", startedAt: new Date().toISOString() });
  try {
    const folderRoot = project.values.targetType === "폴더" ? store.resolveAllowedRoot(project.values.rootId) : undefined;
    const out = await runScan(
      { values: project.values, allowedHosts: store.readAllowed("hosts").map((h) => h.value), folderRootPath: folderRoot?.value },
      {
        shouldCancel: () => store.isCancelRequested(scanId),
        onProgress: (p) => {
          scan = update(scan!, { status: p.status, donePages: p.donePages, totalPages: p.totalPages });
        },
      },
    );
    for (const pg of out.pages) {
      store.writeHtml(scanId, pg.id, pg.source);
      if (pg.shotBuffer) store.writeShot(scanId, pg.id, pg.shotBuffer);
    }
    store.writePages(scanId, out.pages.map((p) => ({ id: p.id, target: p.target, title: p.title, httpStatus: p.httpStatus, checkedAt: p.checkedAt, ...(p.shot ? { shot: p.shot } : {}) })));
    store.writeFindings(scanId, out.findings);
    scan = update(scan, {
      status: out.cancelled ? "취소" : "완료",
      results: out.results,
      uncollected: out.uncollected,
      blocked: out.blocked,
      donePages: out.pages.length,
      totalPages: out.pages.length,
    });
    log(`${scanId}: ${out.cancelled ? "취소" : "완료"} (${out.pages.length}쪽, 발견 ${out.findings.length}건)`);
  } catch (e) {
    const message = e instanceof GuardError ? e.message : "점검 중 오류가 발생했습니다. 시작 주소가 열리는지 확인한 뒤 다시 점검해 주세요.";
    if (!(e instanceof GuardError)) console.error(e);
    update(scan, { status: "실패", error: message });
    log(`${scanId}: 실패 - ${message}`);
  }
}

log(`작업기 시작 (데이터: ${store.dataDir()})`);
failStale();
// 생존 표시: 점검 중에도 계속 남겨서 화면이 "작업기가 꺼져 있다"고 잘못 알리지 않게 한다
setInterval(() => store.writeWorkerBeat(), 5000);
store.writeWorkerBeat();
for (;;) {
  const next = store.claimNext();
  if (next) await processScan(next);
  else {
    failStale();
    await sleep(POLL_MS);
  }
}
