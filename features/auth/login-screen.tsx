"use client";

import { useState } from "react";
import { CircleX, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useLogin } from "./use-login";

const ALERT_TEXT = {
  invalid: "아이디 또는 비밀번호가 올바르지 않습니다. 다시 입력하거나 관리자에게 문의해 주세요.",
  locked: "로그인 시도가 너무 많습니다. 10분 뒤에 다시 시도해 주세요.",
} as const;

export function LoginScreen() {
  const { status, errors, submit, usernameRef, passwordRef } = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const submitting = status === "submitting";
  const alertText = status === "invalid" || status === "locked" ? ALERT_TEXT[status] : null;

  return (
    <div className="min-h-dvh bg-muted">
      <header className="flex justify-end px-4 py-3 md:px-6">
        <ThemeToggle />
      </header>
      <main id="main" className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10 md:py-16">
        <div className="flex items-center justify-center gap-2 text-lg font-semibold">
          <ShieldCheck className="size-6" aria-hidden="true" />
          웹 접근성 분석
        </div>
        <div className="flex flex-col gap-6 rounded-lg border bg-card shadow-xs p-6 text-card-foreground">
          <h1 className="text-2xl leading-[34px] font-bold">로그인</h1>

          {alertText && (
            <Alert variant="destructive" role="alert">
              <CircleX aria-hidden="true" />
              <AlertDescription>{alertText}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="username">아이디</Label>
              <Input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                ref={usernameRef}
                aria-invalid={errors.username ? true : undefined}
                aria-describedby={errors.username ? "username-error" : undefined}
                spellCheck={false}
              />
              {errors.username && (
                <p id="username-error" className="text-sm text-destructive">
                  {errors.username}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password">비밀번호</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  ref={passwordRef}
                  aria-invalid={errors.password ? true : undefined}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  spellCheck={false}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="shrink-0"
                  aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 표시"}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </Button>
              </div>
              {errors.password && (
                <p id="password-error" className="text-sm text-destructive">
                  {errors.password}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting} aria-disabled={submitting}>
              {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
              {submitting ? "로그인 중…" : "로그인"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
