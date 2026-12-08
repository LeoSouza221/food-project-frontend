import { authenticatedFetch } from "@/lib/client-session";
import type { GetOrdersResponse, Order, OrderStatus } from "../types/order";

export class OrderRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "OrderRequestError";
  }
}

async function orderRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await authenticatedFetch(url, init);
  const data: unknown = await response.json();
  if (response.ok) return data as T;

  const backendMessage =
    typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
      ? data.error
      : "";
  const message =
    response.status === 409
      ? "O status deste pedido mudou ou a transição não é permitida. Atualize os dados."
      : response.status === 404
        ? "O pedido não foi encontrado."
        : backendMessage || "Não foi possível concluir a operação com o pedido.";

  throw new OrderRequestError(message, response.status);
}

export async function getOrders(): Promise<GetOrdersResponse> {
  return orderRequest<GetOrdersResponse>("/api/orders");
}

export async function getOrder(id: string): Promise<Order> {
  const response = await orderRequest<{ order: Order }>(`/api/orders/${id}`);
  return response.order;
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
  const response = await orderRequest<{ order: Order }>(`/api/orders/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return response.order;
}
