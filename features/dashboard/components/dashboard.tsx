"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrders } from "@/features/orders/hooks/use-orders";
import { useProducts } from "@/features/products/hooks/use-products";
import { statusLabels } from "@/features/orders/order-status";
import { summarizeOrders } from "../summary";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export function Dashboard() {
  const orders = useOrders();
  const products = useProducts();

  if (orders.isError || products.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Não foi possível carregar o painel. Verifique a conexão e tente novamente.</p>
        <Button onClick={() => {
          if (orders.isError) void orders.refetch();
          if (products.isError) void products.refetch();
        }}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (orders.isPending || products.isPending) {
    return (
      <div aria-label="Carregando painel" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28" />
        ))}
      </div>
    );
  }

  const summary = summarizeOrders(orders.data.orders);
  const metrics = [
    { label: "Total de pedidos", value: summary.total, detail: "Todos os pedidos registrados" },
    { label: "Aguardando confirmação", value: summary.pending, detail: "Pedidos pendentes" },
    { label: "Em andamento", value: summary.inProgress, detail: "Confirmados, em preparo ou prontos" },
    { label: "Produtos cadastrados", value: products.data.products.length, detail: "Itens no catálogo" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader>
              <CardDescription>{metric.label}</CardDescription>
              <CardTitle className="text-3xl font-semibold">{metric.value}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">{metric.detail}</CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pedidos recentes</CardTitle>
          <CardDescription>Os cinco últimos pedidos registrados. Horários de Brasília.</CardDescription>
        </CardHeader>
        <CardContent>
          {summary.recent.length === 0 ? (
            <p className="py-4 text-muted-foreground">Ainda não há pedidos registrados.</p>
          ) : (
            <ul className="divide-y">
              {summary.recent.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="font-medium">Pedido {order.id}</p>
                    <p className="text-muted-foreground">
                      {date.format(new Date(order.createdAt))} · {order.fulfillmentType === "delivery" ? "Entrega" : "Retirada"}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-medium">{money.format(order.total)}</p>
                    <p className="text-muted-foreground">{statusLabels[order.status]}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
