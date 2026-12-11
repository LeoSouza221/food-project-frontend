import { OrdersList } from "@/features/orders/components/orders-list";

export const instant = false;

export default function OrdersPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pedidos</h1>
        <p className="text-muted-foreground">Acompanhe pedidos e atualize o andamento da operação.</p>
      </div>
      <OrdersList />
    </section>
  );
}
