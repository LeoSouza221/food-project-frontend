"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { restoreSession } from "@/lib/client-session";

export function SessionRecovery({ loginPath = "/admin/login" }: { loginPath?: string }) {
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    let active = true;
    restoreSession().then(
      (restored) => {
        if (!active) return;
        if (restored) router.refresh();
        else router.replace(loginPath);
      },
      (reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Erro ao renovar a sessão.");
      },
    );
    return () => {
      active = false;
    };
  }, [attempt, loginPath, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      {error ? (
        <>
          <p role="alert">{error}</p>
          <Button onClick={() => {
            setError("");
            setAttempt((value) => value + 1);
          }}>
            Tentar novamente
          </Button>
          <Button variant="outline" onClick={() => router.replace(loginPath)}>
            Ir para login
          </Button>
        </>
      ) : (
        <p>Renovando sessão...</p>
      )}
    </div>
  );
}
