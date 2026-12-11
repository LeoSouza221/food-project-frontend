import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import AdminShell from "@/components/layout/admin-shell";
import { SessionRecovery } from "@/components/auth/session-recovery";
import { REFRESH_COOKIE } from "@/lib/auth-session";
import { getCurrentUser } from "@/lib/dal";

export const instant = false;

interface AdminContentProps {
  children: ReactNode;
}

async function AdminContent({ children }: AdminContentProps) {
  const user = await getCurrentUser();

  if (!user) {
    if ((await cookies()).get(REFRESH_COOKIE)?.value) {
      return <SessionRecovery loginPath="/admin/login" />;
    }
    redirect("/admin/login");
  }
  if (user.role !== "admin") {
    redirect("/admin/login");
  }

  return <AdminShell>{children}</AdminShell>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">Carregando painel...</div>
      }
    >
      <AdminContent>{children}</AdminContent>
    </Suspense>
  );
}
