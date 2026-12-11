import { Dashboard } from "@/features/dashboard/components/dashboard";

export const instant = false;

export default function AdminPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Visão geral</h1>
        <p className="text-muted-foreground">Acompanhe a operação do restaurante.</p>
      </div>
      <Dashboard />
    </section>
  );
}
