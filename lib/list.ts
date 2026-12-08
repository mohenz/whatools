export const PAGE_SIZE = 50; // Bloom 10.4: 50개를 넘는 목록은 페이지네이션

export function filterByQuery<T>(items: T[], query: string, pick: (item: T) => string[]): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) => pick(item).some((text) => text.toLowerCase().includes(q)));
}

export function paginate<T>(items: T[], page: number, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pages);
  const start = (current - 1) * size;
  const slice = items.slice(start, start + size);
  return { slice, page: current, pages, from: items.length === 0 ? 0 : start + 1, to: start + slice.length, total: items.length };
}
