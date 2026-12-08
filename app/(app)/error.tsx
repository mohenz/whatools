"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

// Next 16의 오류 경계는 reset이 아니라 retry를 받는다 (node_modules/next/dist/docs/01-app/01-getting-started/10-error-handling.md)
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TriangleAlert aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>화면을 불러오지 못했습니다</EmptyTitle>
        <EmptyDescription>일시적인 문제일 수 있습니다. 잠시 후 다시 시도해 주세요. 계속되면 관리자에게 문의해 주세요.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button" size="lg" onClick={() => retry()}>
          다시 시도
        </Button>
      </EmptyContent>
    </Empty>
  );
}
