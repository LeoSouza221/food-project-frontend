"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { statusLabels } from "../order-status";
import { useOrders } from "../hooks/use-orders";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export function OrdersListLoading() {
  return (
    <div aria-label="Carregando pedidos" className="space-y-3">
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}

export function OrdersList() {
  const orders = useOrders();

  if (orders.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Não foi possível carregar os pedidos. Tente novamente.</p>
        <Button onClick={() => void orders.refetch()}>Tentar novamente</Button>
      </div>
    );
  }

  if (orders.isPending) {
    return <OrdersListLoading />;
  }

  if (orders.data.orders.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">Ainda não há pedidos.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Pedido</TableHead>
            <TableHead>Data</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Atendimento</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Ação</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.data.orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-medium">#{order.id.slice(0, 8)}</TableCell>
              <TableCell>{date.format(new Date(order.createdAt))}</TableCell>
              <TableCell title={order.userId}>{order.userId.slice(0, 8)}</TableCell>
              <TableCell>{order.fulfillmentType === "delivery" ? "Entrega" : "Retirada"}</TableCell>
              <TableCell>{statusLabels[order.status]}</TableCell>
              <TableCell className="text-right">{money.format(order.total)}</TableCell>
              <TableCell>
                <Button
                  nativeButton={false}
                  render={<Link href={`/admin/orders/${order.id}`} />}
                  variant="outline"
                  size="sm"
                >
                  Detalhes
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
