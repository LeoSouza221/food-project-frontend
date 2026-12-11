import type { ReactNode } from "react";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SessionRecovery } from "@/components/auth/session-recovery";
import { CustomerShell } from "@/components/layout/customer-shell";
import { REFRESH_COOKIE } from "@/lib/auth-session";
import { getCurrentUser } from "@/lib/dal";

async function CustomerContent({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    if ((await cookies()).get(REFRESH_COOKIE)?.value) {
      return <SessionRecovery loginPath="/login" />;
    }
    redirect("/login");
  }
  if (user.role !== "customer") {
    redirect("/login");
  }

  return <CustomerShell>{children}</CustomerShell>;
}

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Carregando sua conta...
        </div>
      }
    >
      <CustomerContent>{children}</CustomerContent>
    </Suspense>
  );
}
