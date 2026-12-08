// 화면과 API가 쓰는 저장소 함수. 목업 저장소(lib/mock/repo.ts)와 같은 모양을 유지해 화면 코드를 거의 바꾸지 않는다.
import { connection } from "next/server";
import { sourceWindows } from "@/lib/source-view";
import { summarize, type Summary } from "@/lib/verdict";
import { DEFAULT_VALUES, type ProjectFormValues } from "@/lib/project-form";
import type { AllowedEntry, Finding, ManualCheck, Project, Scan, ScanPage } from "@/lib/types";
import * as store from "./store";

function displayTarget(v: ProjectFormValues): string {
  if (v.targetType === "주소") {
    const urls = v.startUrls.filter((u) => u.trim());
    return urls.length > 1 ? `${urls[0]} 외 ${urls.length - 1}개` : (urls[0] ?? "");
  }
  return v.subPath.trim() || "(허용 폴더 전체)"; // 서버 절대 경로는 내보내지 않는다
}

const toProject = (sp: store.StoredProject, latest?: Scan): Project => ({
  id: sp.id,
  name: sp.values.name,
  targetType: sp.values.targetType,
  target: displayTarget(sp.values),
  latestScanId: latest?.id,
});

function scansOf(projectId: string): Scan[] {
  return store
    .listScanIds()
    .map((id) => store.readScan(id))
    .filter((s): s is Scan => !!s && s.projectId === projectId)
    .sort((a, b) => (a.id < b.id ? 1 : -1)); // id에 시각이 들어 있어 최신이 앞
}

export interface ProjectListItem {
  project: Project;
  scan?: Scan;
  summary?: Summary;
}

export async function listProjects(): Promise<ProjectListItem[]> {
  await connection();
  return store
    .readProjects()
    .map((sp) => {
      const scan = scansOf(sp.id)[0];
      return { project: toProject(sp, scan), scan, summary: scan && scan.results.length > 0 && scan.status === "완료" ? summarize(scan.results) : undefined };
    })
    .reverse(); // 최근에 만든 프로젝트가 위
}

export async function getProject(id: string): Promise<Project | undefined> {
  await connection();
  const sp = store.readProjects().find((p) => p.id === id);
  return sp ? toProject(sp, scansOf(id)[0]) : undefined;
}

export async function getProjectFormValues(id: string): Promise<ProjectFormValues | undefined> {
  await connection();
  const sp = store.readProjects().find((p) => p.id === id);
  if (!sp) return undefined;
  const values = { ...DEFAULT_VALUES, ...sp.values, consent: true };
  const root = store.resolveAllowedRoot(values.rootId);
  return root ? { ...values, rootId: store.allowedRootId(root.value) } : values;
}

export async function getScan(id: string): Promise<{ scan: Scan; project: Project } | undefined> {
  await connection();
  const scan = store.readScan(id);
  const sp = scan && store.readProjects().find((p) => p.id === scan.projectId);
  return scan && sp ? { scan, project: toProject(sp, scan) } : undefined;
}

export async function listScans(projectId: string): Promise<Scan[]> {
  await connection();
  return scansOf(projectId).filter((s) => s.startedAt);
}

export async function listAllFindings(scanId: string): Promise<Finding[]> {
  await connection();
  return store.readFindings(scanId);
}

export async function listFindings(scanId: string, ruleNo: string): Promise<Finding[]> {
  return (await listAllFindings(scanId)).filter((f) => f.ruleNo === ruleNo);
}

export async function listPages(scanId: string): Promise<ScanPage[]> {
  await connection();
  return store.readPages(scanId).map((p) => ({ ...p, source: [] }));
}

export async function getPage(scanId: string, pageId: string): Promise<{ page: ScanPage; findings: Finding[] } | undefined> {
  await connection();
  const meta = store.readPages(scanId).find((p) => p.id === pageId);
  if (!meta) return undefined;
  const findings = store.readFindings(scanId).filter((f) => f.pageId === pageId);
  const source = sourceWindows(store.readHtml(scanId, pageId), findings.map((f) => f.line));
  return { page: { ...meta, source }, findings };
}

export async function listManualChecks(scanId: string): Promise<ManualCheck[]> {
  await connection();
  return store.readManual(scanId);
}

export async function listRootOptions(): Promise<{ id: string; label: string }[]> {
  await connection();
  return store.readAllowed("folders").map((f, i) => ({ id: store.allowedRootId(f.value), label: f.note || `허용 폴더 ${i + 1}` }));
}

export async function listAllowedHostValues(): Promise<string[]> {
  await connection();
  return store.readAllowed("hosts").map((h) => h.value);
}
export async function listAllowedHosts(): Promise<AllowedEntry[]> {
  await connection();
  return store.readAllowed("hosts");
}
export async function listAllowedFolders(): Promise<AllowedEntry[]> {
  await connection();
  return store.readAllowed("folders");
}

/** 프로젝트에 저장된 루트 선택값을 현재 허용 목록의 항목으로 해석한다. */
export function resolveProjectRoot(rootId: string): AllowedEntry | undefined {
  return store.resolveAllowedRoot(rootId);
}

// ── 변경 ──
export function createProject(values: ProjectFormValues): string {
  const id = store.newId("p");
  store.writeProjects([...store.readProjects(), { id, values: { ...values, consent: true }, createdAt: new Date().toISOString() }]);
  return id;
}
export function updateProject(id: string, values: ProjectFormValues): boolean {
  const list = store.readProjects();
  const i = list.findIndex((p) => p.id === id);
  if (i < 0) return false;
  list[i] = { ...list[i], values: { ...values, consent: true } };
  store.writeProjects(list);
  return true;
}
export function deleteProject(id: string): boolean {
  const list = store.readProjects();
  if (!list.some((p) => p.id === id)) return false;
  for (const s of scansOf(id)) store.removeScan(s.id); // 점검 이력도 함께 삭제
  store.writeProjects(list.filter((p) => p.id !== id));
  return true;
}

const RUNNING = ["대기", "수집 중", "분석 중"];
/** 점검을 대기열에 올린다. 이미 진행 중인 점검이 있으면 그 id를 돌려주지 않고 null */
export function startScan(projectId: string, totalPagesHint: number): string | null {
  if (scansOf(projectId).some((s) => RUNNING.includes(s.status))) return null;
  const scan: Scan = { id: store.newId("s"), projectId, status: "대기", totalPages: totalPagesHint, donePages: 0, results: [], uncollected: [] };
  store.writeScan(scan);
  store.enqueue(scan.id);
  return scan.id;
}
export function cancelScan(scanId: string): boolean {
  const scan = store.readScan(scanId);
  if (!scan || !RUNNING.includes(scan.status)) return false;
  store.requestCancel(scanId);
  return true;
}

export function saveManualCheck(scanId: string, check: ManualCheck) {
  const list = store.readManual(scanId).filter((c) => c.ruleNo !== check.ruleNo);
  store.writeManual(scanId, [...list, check]);
}

export function addAllowed(kind: "hosts" | "folders", entry: AllowedEntry): "ok" | "duplicate" {
  const list = store.readAllowed(kind);
  if (list.some((e) => e.value.toLowerCase() === entry.value.toLowerCase())) return "duplicate";
  store.writeAllowed(kind, [...list, entry]);
  return "ok";
}
export function removeAllowed(kind: "hosts" | "folders", value: string): boolean {
  const list = store.readAllowed(kind);
  if (!list.some((e) => e.value === value)) return false;
  store.writeAllowed(kind, list.filter((e) => e.value !== value));
  return true;
}
