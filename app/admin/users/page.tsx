import { UsersList } from "@/features/users/components/users-list";

export const instant = false;

export default function UsersPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Usuários</h1>
        <p className="text-muted-foreground">
          Consulte os clientes e administradores cadastrados.
        </p>
      </div>
      <UsersList />
    </section>
  );
}
