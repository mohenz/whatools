import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export interface Column<T> {
  header: string;
  cell: (item: T) => React.ReactNode;
  className?: string;
  mono?: boolean;
}

interface Props<T> {
  items: T[];
  columns: Column<T>[];
  getKey: (item: T) => string;
  actions?: (item: T) => React.ReactNode;
  caption: string;
}

// Bloom 13: 데스크톱 표는 모바일에서 카드 목록으로 바꾼다(가로로 무조건 줄이지 않는다).
export function DataRows<T>({ items, columns, getKey, actions, caption }: Props<T>) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-lg border bg-card shadow-xs md:block">
        <Table>
          <caption className="sr-only">{caption}</caption>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.header} className={c.className}>
                  {c.header}
                </TableHead>
              ))}
              {actions && <TableHead className="text-right">작업</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={getKey(item)}>
                {columns.map((c) => (
                  <TableCell key={c.header} className={`${c.className ?? ""} ${c.mono ? "font-mono text-[13px] break-all whitespace-normal" : ""}`}>
                    {c.cell(item)}
                  </TableCell>
                ))}
                {actions && <TableCell><div className="flex flex-wrap items-center justify-end gap-2">{actions(item)}</div></TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {items.map((item) => (
          <li key={getKey(item)} className="flex flex-col gap-3 rounded-lg border bg-card shadow-xs p-4">
            <dl className="flex flex-col gap-2 text-sm">
              {columns.map((c) => (
                <div key={c.header} className="flex flex-col gap-0.5">
                  <dt className="text-muted-foreground">{c.header}</dt>
                  <dd className={c.mono ? "font-mono text-[13px] break-all" : ""}>{c.cell(item)}</dd>
                </div>
              ))}
            </dl>
            {actions && <div className="flex flex-wrap items-center gap-2 border-t pt-3">{actions(item)}</div>}
          </li>
        ))}
      </ul>
    </>
  );
}
