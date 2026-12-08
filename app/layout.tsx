import type { Metadata } from "next";
import localFont from "next/font/local";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SkipLink } from "@/components/layout/skip-link";
import { Toaster } from "@/components/ui/sonner";

// Bloom 6.1: 본문 글꼴 Pretendard Variable (대체: Noto Sans KR 등은 globals.css의 글꼴 목록)
const pretendard = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  variable: "--font-pretendard",
  display: "swap",
  weight: "45 920",
});

export const metadata: Metadata = {
  // KWCAG 6.4.2: 화면마다 고유한 제목 "화면 제목 · 상세 정보 · 웹 접근성 분석"
  title: { template: "%s · 웹 접근성 분석", default: "웹 접근성 분석" },
  description: "한국형 웹 콘텐츠 접근성 지침 2.2(KWCAG 2.2) 33개 검사항목 점검 서비스",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={pretendard.variable} suppressHydrationWarning>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        <ThemeProvider>
          <SkipLink />
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
