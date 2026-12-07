import { authenticatedFetch } from "@/lib/client-session";
import type { GetOrdersResponse } from "../types/order";

export async function getOrders(): Promise<GetOrdersResponse> {
  const response = await authenticatedFetch("/api/orders");
  if (!response.ok) {
    throw new Error("Erro ao buscar pedidos");
  }
  return response.json();
}
