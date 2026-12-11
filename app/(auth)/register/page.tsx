import { CustomerRegistrationForm } from "@/features/auth/components/customer-registration-form";
import Link from "next/link";

export default function CustomerRegistrationPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-4 px-4 py-10">
      <CustomerRegistrationForm />
      <p className="text-sm text-muted-foreground">
        Já tem uma conta?{" "}
        <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/login">
          Entrar
        </Link>
      </p>
      <Link className="text-sm text-muted-foreground underline-offset-4 hover:underline" href="/">
        Voltar ao cardápio
      </Link>
    </main>
  );
}
