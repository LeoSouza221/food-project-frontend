import { OrderDetails } from "@/features/orders/components/order-details";

export const instant = false;

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Detalhes do pedido</h1>
        <p className="text-muted-foreground">Consulte os itens e gerencie o status do pedido.</p>
      </div>
      <OrderDetails id={id} />
    </section>
  );
}
