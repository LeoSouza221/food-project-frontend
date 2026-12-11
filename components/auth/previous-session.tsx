import { cookies } from "next/headers";
import { LogoutButton } from "@/components/auth/logout-button";
import { REFRESH_COOKIE } from "@/lib/auth-session";

export async function PreviousSession({ redirectTo }: { redirectTo: string }) {
  const cookieStore = await cookies();
  if (!cookieStore.get(REFRESH_COOKIE)?.value) return null;

  return (
    <div className="mt-4 flex items-center gap-3">
      <p className="text-sm">Encerre a sessão anterior para entrar novamente.</p>
      <LogoutButton redirectTo={redirectTo} />
    </div>
  );
}
