import type { Order } from "../orders/types/order";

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
