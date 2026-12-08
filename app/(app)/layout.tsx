import { AppHeader } from "@/components/layout/app-header";
import { CURRENT_USER } from "@/lib/mock/session";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-muted md:flex">
      <AppHeader userName={CURRENT_USER.name} isAdmin={CURRENT_USER.role === "관리자"} />
      <main id="main" className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
        {children}
      </main>
    </div>
  );
}
