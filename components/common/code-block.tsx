import { CopyButton } from "./copy-button";

// 코드는 글꼴 JetBrains Mono, 긴 줄은 가로 스크롤(Bloom 6.1·7.2). 키보드로 스크롤할 수 있게 tabIndex를 준다.
export function CodeBlock({ code, copyLabel = "코드 복사" }: { code: string; copyLabel?: string }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <pre tabIndex={0} aria-label="HTML 코드 조각" className="min-w-0 flex-1 overflow-x-auto rounded-md border bg-muted p-3 font-mono text-[13px] leading-5">
        <code>{code}</code>
      </pre>
      <div className="shrink-0">
        <CopyButton text={code} label={copyLabel} doneMessage="코드를 복사했습니다." />
      </div>
    </div>
  );
}
