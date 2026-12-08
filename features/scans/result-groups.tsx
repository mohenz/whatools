import Link from "next/link";
import { AdvisoryBadge, ModeBadge, VerdictBadge } from "@/components/common/badges";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ResultGroup, ResultRow } from "@/lib/scan-view";
import type { Verdict } from "@/lib/types";

const ORDER: Verdict[] = ["위반", "수동확인", "준수", "해당없음"];

function RuleLink({ scanId, row }: { scanId: string; row: ResultRow }) {
  return (
    <span className="flex flex-wrap items-center gap-2">
      <Link href={`/scans/${scanId}/items/${row.rule.no}`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:no-underline md:min-h-9">
        {row.rule.no} {row.rule.name}
      </Link>
      {row.rule.advisory && <AdvisoryBadge />}
    </span>
  );
}

function GroupTable({ scanId, group }: { scanId: string; group: ResultGroup }) {
  return (
    <>
      {/* 데스크톱: 표 */}
      <div className="hidden md:block">
        <Table>
          <TableCaption className="sr-only">{group.principle.name} 검사항목 결과</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>번호 · 검사항목</TableHead>
              <TableHead className="w-24">방식</TableHead>
              <TableHead className="w-32">판정</TableHead>
              <TableHead className="w-20 text-right">위반</TableHead>
              <TableHead className="w-24 text-right">수동확인</TableHead>
              <TableHead className="w-20 text-right">준수</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {group.rows.map((row) => (
              <TableRow key={row.rule.no}>
                <TableCell className="whitespace-normal">
                  <RuleLink scanId={scanId} row={row} />
                </TableCell>
                <TableCell>
                  <ModeBadge mode={row.rule.mode} />
                </TableCell>
                <TableCell>
                  <VerdictBadge verdict={row.verdict} />
                </TableCell>
                <TableCell className="text-right" data-numeric>
                  {row.result.fail}
                </TableCell>
                <TableCell className="text-right" data-numeric>
                  {row.result.manual}
                </TableCell>
                <TableCell className="text-right" data-numeric>
                  {row.result.pass}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* 모바일: 항목 카드 */}
      <ul className="flex flex-col gap-3 p-3 md:hidden">
        {group.rows.map((row) => (
          <li key={row.rule.no} className="flex flex-col gap-3 rounded-lg border bg-card shadow-xs p-4">
            <RuleLink scanId={scanId} row={row} />
            <div className="flex flex-wrap items-center gap-2">
              <VerdictBadge verdict={row.verdict} />
              <ModeBadge mode={row.rule.mode} />
            </div>
            <p className="flex gap-4 border-t pt-3 text-sm" data-numeric>
              <span>
                위반 <strong>{row.result.fail}</strong>
              </span>
              <span>
                수동확인 <strong>{row.result.manual}</strong>
              </span>
              <span>
                준수 <strong>{row.result.pass}</strong>
              </span>
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

export function ResultGroups({ scanId, groups }: { scanId: string; groups: ResultGroup[] }) {
  const visible = groups.filter((g) => g.rows.length > 0);
  return (
    <Accordion type="multiple" defaultValue={groups.map((g) => String(g.principle.no))} className="overflow-hidden rounded-lg border bg-card shadow-xs">
      {visible.map((group) => {
        const summary = ORDER.filter((v) => group.counts[v] > 0)
          .map((v) => `${v} ${group.counts[v]}`)
          .join(" · ");
        return (
          <AccordionItem key={group.principle.no} value={String(group.principle.no)}>
            <AccordionTrigger className="items-center gap-3 rounded-none bg-muted/60 px-4 py-3 text-base font-semibold hover:no-underline">
              <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4">
                <span>
                  {group.principle.no}. {group.principle.name} ({group.total})
                </span>
                <span className="text-sm font-normal text-muted-foreground" data-numeric>
                  {summary}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-0">
              <GroupTable scanId={scanId} group={group} />
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
