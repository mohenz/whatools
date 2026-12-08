"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// Bloom 2장: Light + Dark. 표준 절차서의 [data-theme="dark"]와 shadcn의 .dark 클래스를 함께 설정한다.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute={["class", "data-theme"]}
      defaultTheme="system"
      enableSystem
      storageKey="whatools-theme"
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
