import type { Order, OrderStatus } from "../orders/types/order";

export const statusLabels: Record<OrderStatus, string> = {
  pending: "Aguardando confirmação",
  confirmed: "Confirmado",
  preparing: "Em preparo",
  ready: "Pronto",
  completed: "Concluído",
  cancelled: "Cancelado",
};

export function summarizeOrders(orders: Order[]) {
  return {
    total: orders.length,
    pending: orders.filter((order) => order.status === "pending").length,
    inProgress: orders.filter((order) =>
      ["confirmed", "preparing", "ready"].includes(order.status),
    ).length,
    recent: orders.slice(0, 5),
  };
}
