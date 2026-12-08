import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { isSafeRelativePath } from "@/lib/project-form";
import { GuardError } from "./guard";

const PUBLIC_EXTENSIONS = new Set([".html", ".htm", ".css", ".js", ".mjs", ".json", ".xml", ".txt", ".svg", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".ico", ".woff", ".woff2", ".ttf", ".otf", ".eot", ".mp4", ".webm", ".mp3", ".ogg", ".vtt", ".wasm"]);
const PREFIX = "/__whatools__/";
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf", ".eot": "application/vnd.ms-fontobject", ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".vtt": "text/vtt", ".wasm": "application/wasm",
};

function resolvePublicFile(root: string, rel: string): string | null {
  if (!rel || rel.includes("\\") || rel.includes("\0") || path.posix.isAbsolute(rel)) return null;
  const segments = rel.split("/").filter(Boolean);
  if (segments.some((s) => s === "." || s === "..")) return null;
  let current = root;
  for (const segment of segments) {
    current = path.join(current, segment);
    let stat: fs.Stats;
    try { stat = fs.lstatSync(current); } catch { return null; }
    if (stat.isSymbolicLink()) return null;
  }
  try {
    if (!fs.statSync(current).isFile() || !PUBLIC_EXTENSIONS.has(path.extname(current).toLowerCase())) return null;
    const real = fs.realpathSync(current);
    return real.startsWith(root + path.sep) ? real : null;
  } catch { return null; }
}

export async function createFolderSite(rootPath: string, subPath: string) {
  if (!isSafeRelativePath(subPath)) throw new GuardError("점검 경로가 허용 폴더 안에 있지 않습니다.");
  let root: string;
  try {
    const absolute = path.resolve(rootPath);
    const parsed = path.parse(absolute);
    let current = parsed.root;
    for (const segment of absolute.slice(parsed.root.length).split(path.sep).filter(Boolean)) {
      current = path.join(current, segment);
      if (fs.lstatSync(current).isSymbolicLink()) throw new Error("symlink");
    }
    root = fs.realpathSync(absolute);
  } catch { throw new GuardError("허용 폴더를 찾을 수 없거나 바로가기(심볼릭 링크)가 포함되어 있습니다."); }
  let directory = root;
  for (const segment of subPath.split(/[\\/]/).filter(Boolean)) {
    directory = path.join(directory, segment);
    try {
      const stat = fs.lstatSync(directory);
      if (stat.isSymbolicLink() || !stat.isDirectory()) throw new Error("unsafe");
    } catch { throw new GuardError("점검 경로가 허용 폴더 안에 없거나 폴더가 아닙니다."); }
  }
  const base = directory;
  const server = http.createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405).end(); return; }
    let pathname: string;
    try { pathname = decodeURIComponent(new URL(req.url ?? "/", "http://127.0.0.1").pathname); } catch { res.writeHead(400).end(); return; }
    let rel = pathname.startsWith(PREFIX) ? pathname.slice(PREFIX.length) : pathname.replace(/^\/+/, "");
    if (!rel || rel.endsWith("/")) rel += "index.html";
    const file = resolvePublicFile(base, rel);
    if (!file) { res.writeHead(404, { "X-Content-Type-Options": "nosniff" }).end(); return; }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" });
    if (req.method === "HEAD") res.end(); else fs.createReadStream(file).pipe(res);
  });
  await new Promise<void>((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  const address = server.address();
  if (!address || typeof address === "string") { server.close(); throw new Error("로컬 폴더 서버를 시작하지 못했습니다."); }
  const origin = `http://127.0.0.1:${address.port}`;
  const urlFor = (relative: string) => `${origin}/__whatools__/${relative.split(/[\\/]/).filter(Boolean).map(encodeURIComponent).join("/")}`;
  const relativeFor = (url: string) => {
    const parsed = new URL(url);
    const rel = parsed.pathname.startsWith(PREFIX) ? parsed.pathname.slice(PREFIX.length) : parsed.pathname.replace(/^\/+/, "");
    return decodeURIComponent(rel);
  };
  const listHtml = (limit = Number.POSITIVE_INFINITY) => {
    const found: string[] = [];
    const walk = (dir: string, rel: string) => {
      if (found.length >= limit) return;
      const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, "en"));
      for (const entry of entries) {
        if (found.length >= limit) return;
        if (entry.isSymbolicLink()) continue;
        const nextRel = rel ? `${rel}/${entry.name}` : entry.name;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full, nextRel);
        else if (entry.isFile() && /\.html?$/i.test(entry.name)) found.push(nextRel);
      }
    };
    walk(base, "");
    return found.sort((a, b) => a.localeCompare(b, "en"));
  };
  return { origin, urlFor, relativeFor, listHtml, close: () => new Promise<void>((resolve) => server.close(() => resolve())) };
}
