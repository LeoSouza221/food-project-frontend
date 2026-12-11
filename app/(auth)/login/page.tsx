import LoginForm from "@/components/auth/login-form";
import { PreviousSession } from "@/components/auth/previous-session";
import Link from "next/link";
import { Suspense } from "react";

export default function CustomerLoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm space-y-4">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold">Entrar na sua conta</h1>
          <p className="text-sm text-muted-foreground">Acesse seus pedidos e seu carrinho.</p>
        </div>
        <LoginForm role="customer" />
        <p className="text-center text-sm text-muted-foreground">
          Ainda não tem uma conta?{" "}
          <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/register">
            Cadastre-se
          </Link>
        </p>
        <div className="text-center text-sm">
          <Link className="text-muted-foreground underline-offset-4 hover:underline" href="/">
            Voltar ao cardápio
          </Link>
        </div>
        <Suspense fallback={null}>
          <PreviousSession redirectTo="/login" />
        </Suspense>
      </div>
    </main>
  );
}
