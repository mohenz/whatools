// ponytail: PostgreSQL(설계 v0.2 4장) 대신 쓰는 JSON 파일 저장소. DB 변경은 사용자 승인이 필요하므로(거버넌스 12.1) 파일로 시작한다.
// 웹 앱과 작업기(worker)가 같은 폴더를 읽고 쓴다. 쓰는 쪽을 나눠서 서로 덮어쓰지 않게 한다:
//   웹 앱  : projects.json, allowed-*.json, manual.json, queue/*, CANCEL 표시, scan.json 최초 생성
//   작업기 : scans/<id>/ 아래의 나머지(scan.json 갱신, pages·findings·html·shots)
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import type { ProjectFormValues } from "@/lib/project-form";
import type { AllowedEntry, Finding, ManualCheck, Scan, ScanPage } from "@/lib/types";

export const dataDir = () => process.env.WHATOOLS_DATA ?? path.join(process.cwd(), "local", "data");
const file = (...p: string[]) => path.join(dataDir(), ...p);

export interface StoredProject {
  id: string;
  values: ProjectFormValues;
  createdAt: string;
}

function readJson<T>(f: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(f, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function writeJson(f: string, data: unknown) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const tmp = `${f}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, f); // 읽는 쪽이 쓰다 만 파일을 보지 않게 교체한다
}

export function newId(prefix: string): string {
  const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  return `${prefix}-${stamp}-${Math.random().toString(36).slice(2, 6)}`;
}

// ── 프로젝트 ──
export const readProjects = () => readJson<StoredProject[]>(file("projects.json"), []);
export const writeProjects = (list: StoredProject[]) => writeJson(file("projects.json"), list);

// ── 허용 호스트·폴더 ──
export const readAllowed = (kind: "hosts" | "folders") => readJson<AllowedEntry[]>(file(`allowed-${kind}.json`), []);
export const writeAllowed = (kind: "hosts" | "folders", list: AllowedEntry[]) => writeJson(file(`allowed-${kind}.json`), list);
export const allowedRootId = (value: string) => `root-${createHash("sha256").update(path.resolve(value).toLowerCase()).digest("hex").slice(0, 16)}`;
export function resolveAllowedRoot(rootId: string): AllowedEntry | undefined {
  const roots = readAllowed("folders");
  const stable = roots.find((root) => allowedRootId(root.value) === rootId);
  if (stable) return stable;
  const legacyIndex = /^r([1-9]\d*)$/.exec(rootId);
  return legacyIndex ? roots[Number(legacyIndex[1]) - 1] : undefined;
}

// ── 점검 ──
const scanDir = (id: string) => file("scans", id);
const safeId = (id: string) => /^[A-Za-z0-9_-]+$/.test(id); // 경로 조작 방지: 파일 경로에 쓰는 id는 이 문자만 허용

export function scanExists(id: string): boolean {
  return safeId(id) && fs.existsSync(path.join(scanDir(id), "scan.json"));
}
export const readScan = (id: string): Scan | undefined => (safeId(id) ? readJson<Scan | undefined>(path.join(scanDir(id), "scan.json"), undefined) : undefined);
export const writeScan = (scan: Scan) => safeId(scan.id) && writeJson(path.join(scanDir(scan.id), "scan.json"), scan);

export function listScanIds(): string[] {
  try {
    return fs.readdirSync(file("scans")).filter((n) => safeId(n)).sort();
  } catch {
    return [];
  }
}

export const readPages = (id: string) => (safeId(id) ? readJson<Omit<ScanPage, "source">[]>(path.join(scanDir(id), "pages.json"), []) : []);
export const writePages = (id: string, pages: Omit<ScanPage, "source">[]) => safeId(id) && writeJson(path.join(scanDir(id), "pages.json"), pages);
export const readFindings = (id: string) => (safeId(id) ? readJson<Finding[]>(path.join(scanDir(id), "findings.json"), []) : []);
export const writeFindings = (id: string, list: Finding[]) => safeId(id) && writeJson(path.join(scanDir(id), "findings.json"), list);
export const readManual = (id: string) => (safeId(id) ? readJson<ManualCheck[]>(path.join(scanDir(id), "manual.json"), []) : []);
export const writeManual = (id: string, list: ManualCheck[]) => safeId(id) && writeJson(path.join(scanDir(id), "manual.json"), list);

export function writeHtml(scanId: string, pageId: string, html: string) {
  if (!safeId(scanId) || !safeId(pageId)) return;
  const f = path.join(scanDir(scanId), "html", `${pageId}.html`);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html, "utf8");
}
export function readHtml(scanId: string, pageId: string): string {
  if (!safeId(scanId) || !safeId(pageId)) return "";
  try {
    return fs.readFileSync(path.join(scanDir(scanId), "html", `${pageId}.html`), "utf8");
  } catch {
    return "";
  }
}
export function writeShot(scanId: string, pageId: string, data: Buffer) {
  if (!safeId(scanId) || !safeId(pageId)) return;
  const f = path.join(scanDir(scanId), "shots", `${pageId}.jpg`);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, data);
}
export function readShot(scanId: string, pageId: string): Buffer | null {
  if (!safeId(scanId) || !safeId(pageId)) return null;
  try {
    return fs.readFileSync(path.join(scanDir(scanId), "shots", `${pageId}.jpg`));
  } catch {
    return null;
  }
}

export function removeScan(id: string) {
  if (safeId(id)) fs.rmSync(scanDir(id), { recursive: true, force: true });
}

// ── 대기열·취소 표시 ──
export function enqueue(scanId: string) {
  fs.mkdirSync(file("queue"), { recursive: true });
  fs.writeFileSync(file("queue", scanId), "", "utf8");
}
/** 가장 오래된 대기 점검을 가져간다(파일을 지워 선점). 없으면 undefined */
export function claimNext(): string | undefined {
  try {
    const next = fs.readdirSync(file("queue")).filter(safeId).sort()[0];
    if (!next) return undefined;
    fs.unlinkSync(file("queue", next));
    return next;
  } catch {
    return undefined;
  }
}
export function requestCancel(scanId: string) {
  if (!safeId(scanId)) return;
  fs.mkdirSync(scanDir(scanId), { recursive: true });
  fs.writeFileSync(path.join(scanDir(scanId), "CANCEL"), "", "utf8");
}
export const isCancelRequested = (scanId: string) => safeId(scanId) && fs.existsSync(path.join(scanDir(scanId), "CANCEL"));

// ── 작업기 생존 표시 ──
export const writeWorkerBeat = () => writeJson(file("worker.json"), { at: new Date().toISOString() });
/** 작업기가 최근(15초 안)에 살아 있다고 알렸는지 */
export function isWorkerAlive(): boolean {
  const beat = readJson<{ at?: string }>(file("worker.json"), {});
  return !!beat.at && Date.now() - Date.parse(beat.at) < 15_000;
}
