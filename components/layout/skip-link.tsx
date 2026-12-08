// Bloom 11 / KWCAG 6.4.1: 포커스를 받으면 화면에 보이는 본문 바로가기
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
    >
      본문 바로가기
    </a>
  );
}
