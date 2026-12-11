"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllowedOrderTransitions, statusLabels } from "../order-status";
import { useOrder } from "../hooks/use-orders";
import { useOrderMutations } from "../hooks/use-order-mutations";
import { OrderRequestError } from "../services/orders.service";
import type { OrderStatus } from "../types/order";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export function OrderDetails({ id }: { id: string }) {
  const orderQuery = useOrder(id);
  const mutations = useOrderMutations();
  const [isUpdating, setIsUpdating] = useState(false);

  const updateStatus = async (status: OrderStatus) => {
    if (!orderQuery.data) return;
    setIsUpdating(true);
    try {
      await mutations.updateStatus.mutateAsync({ id: orderQuery.data.id, status });
      toast.success(`Pedido atualizado para "${statusLabels[status]}".`);
    } catch (error) {
      toast.error(
        error instanceof OrderRequestError
          ? error.message
          : "Não foi possível atualizar o pedido. Tente novamente.",
      );
      await orderQuery.refetch();
    } finally {
      setIsUpdating(false);
    }
  };

  if (orderQuery.isPending) {
    return <Skeleton aria-label="Carregando pedido" className="h-96 w-full" />;
  }

  if (orderQuery.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>{orderQuery.error instanceof OrderRequestError ? orderQuery.error.message : "Não foi possível carregar o pedido."}</p>
        <div className="flex gap-2">
          <Button nativeButton={false} variant="outline" render={<Link href="/admin/orders" />}>
            <ArrowLeft /> Voltar aos pedidos
          </Button>
          <Button onClick={() => void orderQuery.refetch()}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  const order = orderQuery.data;
  const availableTransitions = getAllowedOrderTransitions(order.status);

  return (
    <div className="space-y-6">
      <Button nativeButton={false} variant="outline" render={<Link href="/admin/orders" />}>
        <ArrowLeft /> Voltar aos pedidos
      </Button>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <CardTitle>Pedido #{order.id.slice(0, 8)}</CardTitle>
              <CardDescription className="mt-1">
                Criado em {date.format(new Date(order.createdAt))}
              </CardDescription>
            </div>
            <span className="rounded-full bg-muted px-3 py-1 text-sm font-medium">
              {statusLabels[order.status]}
            </span>
          </div>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <section aria-labelledby="order-customer-heading" className="space-y-2">
            <h2 id="order-customer-heading" className="font-semibold">Cliente</h2>
            <Link
              href={`/admin/users/${order.userId}`}
              className="break-all text-sm text-primary underline-offset-4 hover:underline"
            >
              Consultar cadastro
            </Link>
            <p className="break-all text-xs text-muted-foreground">{order.userId}</p>
          </section>
          <section aria-labelledby="order-service-heading" className="space-y-2">
            <h2 id="order-service-heading" className="font-semibold">Tipo de atendimento</h2>
            <p className="text-sm text-muted-foreground">
              {order.fulfillmentType === "delivery" ? "Entrega" : "Retirada"}
            </p>
            {order.fulfillmentType === "delivery" && order.deliveryAddress && (
              <address className="text-sm not-italic text-muted-foreground">
                {order.deliveryAddress.street}, {order.deliveryAddress.number}
                {order.deliveryAddress.complement && `, ${order.deliveryAddress.complement}`}
                <br />
                {order.deliveryAddress.neighborhood}, {order.deliveryAddress.city} - {order.deliveryAddress.state}
              </address>
            )}
          </section>
          {order.notes && (
            <section aria-labelledby="order-notes-heading" className="space-y-2 md:col-span-2">
              <h2 id="order-notes-heading" className="font-semibold">Observações</h2>
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">{order.notes}</p>
            </section>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Itens do pedido</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex flex-wrap justify-between gap-2 border-b pb-3 last:border-0">
              <div>
                <p className="font-medium">{item.productName}</p>
                <p className="text-sm text-muted-foreground">
                  {item.quantity} × {money.format(item.unitPrice)}
                </p>
              </div>
              <p className="font-medium">{money.format(item.subtotal)}</p>
            </div>
          ))}
          <dl className="ml-auto grid max-w-sm gap-2 pt-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt>Subtotal</dt><dd>{money.format(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Taxa de entrega</dt><dd>{money.format(order.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t pt-2 text-base font-semibold">
              <dt>Total</dt><dd>{money.format(order.total)}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Atualizar status</CardTitle>
          <CardDescription>As transições permitidas seguem as regras da operação.</CardDescription>
        </CardHeader>
        <CardContent>
          {availableTransitions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Este pedido não possui outras transições disponíveis.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {availableTransitions.map((status) => (
                <Button
                  key={status}
                  variant={status === "cancelled" ? "destructive" : "default"}
                  disabled={isUpdating}
                  onClick={() => void updateStatus(status)}
                >
                  {status === "cancelled" ? "Cancelar pedido" : `Marcar como ${statusLabels[status]}`}
                </Button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
