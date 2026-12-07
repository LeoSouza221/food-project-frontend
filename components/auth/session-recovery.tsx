"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { restoreSession } from "@/lib/client-session";

export function SessionRecovery() {
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    let active = true;
    restoreSession().then(
      (restored) => {
        if (!active) return;
        if (restored) router.refresh();
        else router.replace("/admin/login");
      },
      (reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Erro ao renovar a sessão.");
      },
    );
    return () => {
      active = false;
    };
  }, [attempt, router]);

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
          <Button variant="outline" onClick={() => router.replace("/admin/login")}>
            Ir para login
          </Button>
        </>
      ) : (
        <p>Renovando sessão...</p>
      )}
    </div>
  );
}
