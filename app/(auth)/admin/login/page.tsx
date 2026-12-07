import LoginForm from "@/components/auth/login-form";
import { LogoutButton } from "@/components/auth/logout-button";
import { REFRESH_COOKIE } from "@/lib/auth-session";
import { cookies } from "next/headers";
import { Suspense } from "react";

async function PreviousSession() {
  const cookieStore = await cookies();
  if (!cookieStore.get(REFRESH_COOKIE)?.value) return null;

  return (
    <div className="mt-4 flex items-center gap-3">
      <p className="text-sm">Encerre a sessão anterior para entrar novamente.</p>
      <LogoutButton />
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Admin Login</h1>
      <LoginForm />
      <Suspense fallback={null}>
        <PreviousSession />
      </Suspense>
    </div>
  );
}
