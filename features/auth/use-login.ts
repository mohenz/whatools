"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { mockLogin } from "@/lib/mock/auth";

export type LoginStatus = "idle" | "submitting" | "invalid" | "locked";
export type LoginErrors = { username?: string; password?: string };

export function useLogin() {
  const router = useRouter();
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<LoginStatus>("idle");
  const [errors, setErrors] = useState<LoginErrors>({});

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return; // Bloom 10.1: 중복 실행 방지
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username") ?? "").trim();
    const password = String(form.get("password") ?? "");

    const next: LoginErrors = {};
    if (!username) next.username = "아이디를 입력해 주세요.";
    if (!password) next.password = "비밀번호를 입력해 주세요.";
    setErrors(next);
    if (next.username || next.password) {
      setStatus("idle");
      // Bloom 10.2: 제출 실패 시 첫 오류 필드로 포커스 이동
      (next.username ? usernameRef : passwordRef).current?.focus();
      return;
    }

    setStatus("submitting");
    const result = await mockLogin(username, password);
    if (result.ok) {
      router.push("/projects");
      return;
    }
    setStatus(result.reason);
    passwordRef.current?.focus();
  }

  return { status, errors, submit, usernameRef, passwordRef };
}
