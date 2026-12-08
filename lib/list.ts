// pmotools 표준 페이징: 표시 개수 20/40/60/80/100/전체(기본 20), 번호 링크 최대 10개, "총 N건 · p / P 페이지"
export const PAGE_SIZES = [20, 40, 60, 80, 100, "all"] as const;
export type PageSize = (typeof PAGE_SIZES)[number];
export const DEFAULT_PAGE_SIZE: PageSize = 20;
export const PAGE_LINK_COUNT = 10;

/** 주소·입력에서 온 값은 허용 목록에 있을 때만 쓰고, 아니면 기본값 */
export function parsePageSize(value: unknown): PageSize {
  if (value === "all") return "all";
  const n = Number(value);
  return PAGE_SIZES.find((s) => s === n) ?? DEFAULT_PAGE_SIZE;
}

export function filterByQuery<T>(items: T[], query: string, pick: (item: T) => string[]): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) => pick(item).some((text) => text.toLowerCase().includes(q)));
}

export function paginate<T>(items: T[], page: number, pageSize: PageSize = DEFAULT_PAGE_SIZE) {
  const size = pageSize === "all" ? Math.max(1, items.length) : pageSize;
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pages);
  const start = (current - 1) * size;
  const slice = items.slice(start, start + size);
  return { slice, page: current, pages, pageSize, from: items.length === 0 ? 0 : start + 1, to: start + slice.length, total: items.length };
}

/** 현재 쪽이 가운데 오도록 최대 count개의 쪽 번호 */
export function pageWindow(page: number, pages: number, count = PAGE_LINK_COUNT): number[] {
  const n = Math.min(count, pages);
  const first = Math.max(1, Math.min(page - Math.floor(count / 2) + 1, pages - n + 1));
  return Array.from({ length: n }, (_, i) => first + i);
}
