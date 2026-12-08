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

const NAV_LINK = "inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium hover:bg-muted md:min-h-9";

// 모든 로그인 화면에서 같은 위치·같은 순서(KWCAG 7.2.2 정신, 의뢰서 5.1): 서비스 이름 · 메뉴 · 테마 전환 · 사용자 메뉴
export function AppHeader({ userName, isAdmin }: Props) {
  const pathname = usePathname();
  const items = [
    { href: "/projects", label: "프로젝트", active: !pathname.startsWith("/settings") },
    ...(isAdmin ? [{ href: "/settings", label: "설정", active: pathname.startsWith("/settings") }] : []),
  ];

  return (
    <header className="border-b bg-card text-card-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2 md:px-6">
        <Link href="/projects" className="mr-2 inline-flex min-h-11 items-center gap-2 font-semibold md:min-h-9">
          <ShieldCheck className="size-6" aria-hidden="true" />
          <span className="hidden sm:inline">웹 접근성 분석</span>
          <span className="sr-only sm:hidden">웹 접근성 분석 홈</span>
        </Link>

        <nav aria-label="주 메뉴" className="flex items-center gap-1">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(NAV_LINK, item.active && "bg-accent text-accent-foreground")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline">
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
    </header>
  );
}
