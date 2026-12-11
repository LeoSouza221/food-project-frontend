import type { ReactNode } from "react";
import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";

export function CustomerShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link className="text-lg font-semibold tracking-tight" href="/">
            Food Project
          </Link>
          <nav aria-label="Navegação do cliente" className="flex items-center gap-3">
            <Link className="text-sm text-muted-foreground hover:text-foreground" href="/">
              Cardápio
            </Link>
            <Link className="text-sm text-muted-foreground hover:text-foreground" href="/cart">
              Carrinho
            </Link>
            <LogoutButton redirectTo="/login" />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
