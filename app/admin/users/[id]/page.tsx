import { UserDetails } from "@/features/users/components/user-details";

export const instant = false;

export default async function UserDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Cadastro do usuário</h1>
        <p className="text-muted-foreground">Dados disponibilizados pela API do Food Project.</p>
      </div>
      <UserDetails id={id} />
    </section>
  );
}
