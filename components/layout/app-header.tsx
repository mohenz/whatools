"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

interface Props {
  userName: string;
  isAdmin: boolean;
}

// pmotools 사이드바: 어두운 배경, 활성 항목은 밝은 반투명 면
const NAV_LINK = "inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-sidebar-foreground hover:bg-sidebar-accent hover:text-white md:min-h-9";
const TOOL_BTN = "border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent hover:text-white dark:bg-transparent dark:hover:bg-sidebar-accent";

// 모든 로그인 화면에서 같은 위치·같은 순서(KWCAG 7.2.2 정신, 의뢰서 5.1): 서비스 이름 · 메뉴 · 테마 전환 · 사용자 메뉴
export function AppHeader({ userName, isAdmin }: Props) {
  const pathname = usePathname();
  const items = [
    { href: "/projects", label: "프로젝트", active: !pathname.startsWith("/settings") },
    ...(isAdmin ? [{ href: "/settings", label: "설정", active: pathname.startsWith("/settings") }] : []),
  ];

  return (
    <aside className="bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-dvh md:w-52 md:shrink-0 md:flex-col">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 md:flex-1 md:flex-col md:items-stretch md:px-2 md:py-3">
        <Link href="/projects" className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 font-bold text-white hover:bg-sidebar-accent md:mb-2 md:min-h-9">
          <ShieldCheck className="size-6" aria-hidden="true" />
          <span className="hidden sm:inline">웹 접근성 분석</span>
          <span className="sr-only sm:hidden">웹 접근성 분석 홈</span>
        </Link>

        <nav aria-label="주 메뉴" className="flex items-center gap-1 md:flex-col md:items-stretch">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(NAV_LINK, item.active && "bg-sidebar-accent text-white")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:mt-auto md:ml-0 md:border-t md:border-sidebar-border md:pt-3">
          <ThemeToggle className={TOOL_BTN} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" className={cn(TOOL_BTN, "md:flex-1 md:justify-between")}>
                {userName}
                <ChevronDown aria-hidden="true" data-icon="inline-end" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href="/login">
                  <LogOut aria-hidden="true" />
                  로그아웃
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </aside>
  );
}
