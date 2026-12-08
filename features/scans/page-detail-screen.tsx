import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton } from "@/components/common/copy-button";
import { ScreenshotPreview } from "@/components/common/screenshot-preview";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { formatDateTime } from "@/lib/format";
import { boxToMarker } from "@/lib/markers";
import type { Finding, Project, ScanPage } from "@/lib/types";
import { PageResultsTab } from "./page-results-tab";
import { PageSourceTab } from "./page-source-tab";

interface Props {
  scanId: string;
  project: Project;
  page: ScanPage;
  findings: Finding[];
}

export function PageDetailScreen({ scanId, project, page, findings }: Props) {
  const isFolder = project.targetType === "폴더";
  // 스크린샷 안에 있는 발견만 번호를 붙여 표시한다(너무 긴 페이지는 위쪽만 저장된다)
  const markers = findings.flatMap((f) => {
    const m = boxToMarker(0, `${f.ruleNo} ${f.selector}`, f.box, page.shot);
    return m ? [m] : [];
  }).slice(0, 30).map((m, i) => ({ ...m, n: i + 1 }));

  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/projects">프로젝트</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={`/scans/${scanId}`}>{project.name}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>페이지 상세</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <section className="flex flex-col gap-3">
        <h1 className="text-2xl leading-[34px] font-bold break-words">
          {page.title} · {project.name}
        </h1>
        {/* 점검 대상 사이트로 나가는 링크를 두지 않는다. 주소는 텍스트로만 보여 주고 복사 버튼을 제공한다 */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="min-w-0 font-mono text-[13px] break-all">{page.target}</span>
          <CopyButton text={page.target} label={isFolder ? "경로 복사" : "주소 복사"} doneMessage={isFolder ? "경로를 복사했습니다." : "주소를 복사했습니다."} />
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <Badge variant="outline" className="h-6 px-2.5">
            HTTP {page.httpStatus}
          </Badge>
          <span data-numeric>{formatDateTime(page.checkedAt)}</span>
        </div>
      </section>

      <Tabs defaultValue="results">
        <TabsList variant="line" aria-label="페이지 상세 보기">
          <TabsTrigger value="results">항목별 결과</TabsTrigger>
          <TabsTrigger value="source">소스</TabsTrigger>
          <TabsTrigger value="shot">스크린샷</TabsTrigger>
        </TabsList>
        <TabsContent value="results" className="pt-4">
          <PageResultsTab scanId={scanId} findings={findings} />
        </TabsContent>
        <TabsContent value="source" className="pt-4">
          <PageSourceTab page={page} findings={findings} />
        </TabsContent>
        <TabsContent value="shot" className="pt-4">
          {!page.shot ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyTitle>스크린샷이 없습니다</EmptyTitle>
                <EmptyDescription>이 페이지의 스크린샷을 저장하지 못했습니다.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ScreenshotPreview src={`/api/scans/${scanId}/pages/${page.id}/screenshot`} size={page.shot} title={page.title} markers={markers} />
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}
