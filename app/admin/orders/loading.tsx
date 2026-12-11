import { OrdersListLoading } from "@/features/orders/components/orders-list";

export default function OrdersLoading() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pedidos</h1>
        <p className="text-muted-foreground">
          Acompanhe pedidos e atualize o andamento da operação.
        </p>
      </div>
      <OrdersListLoading />
    </section>
  );
}
