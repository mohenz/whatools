import type { Metadata } from "next";
import { LoginScreen } from "@/features/auth/login-screen";

export const metadata: Metadata = { title: "로그인" };

export default function LoginPage() {
  return <LoginScreen />;
}
