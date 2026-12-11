"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { withSessionLock } from "@/lib/client-session";

export function LogoutButton({ redirectTo = "/admin/login" }: { redirectTo?: string }) {
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  async function logout() {
    setPending(true);
    try {
      const response = await withSessionLock(() => fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }));
      if (!response.ok) {
        toast.error("Não foi possível encerrar a sessão. Tente novamente.");
        return;
      }
      const result: { revoked: boolean } = await response.json();
      queryClient.clear();
      router.replace(redirectTo);
      router.refresh();
      if (!result.revoked) {
        toast.warning("Sessão local encerrada, mas não foi possível revogá-la no servidor.");
      }
    } catch {
      toast.error("Não foi possível conectar ao serviço de autenticação.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Button variant="outline" type="button" onClick={logout} disabled={pending}>
      {pending ? "Saindo..." : "Sair"}
    </Button>
  );
}
