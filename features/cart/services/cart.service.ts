import { authenticatedFetch } from "@/lib/client-session";
import type { Cart, GetCartResponse } from "../types/cart";

export class CartRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "CartRequestError";
  }
}

async function cartRequest(url: string, init?: RequestInit): Promise<Cart> {
  const response = await authenticatedFetch(url, init, "/login");
  const data: unknown = await response.json();
  if (response.ok) return (data as GetCartResponse).cart;

  const backendMessage =
    typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
      ? data.error
      : "";
  const message =
    response.status === 404
      ? "Este produto não está mais disponível no carrinho."
      : response.status === 409
        ? "A quantidade máxima permitida para este produto foi atingida."
        : backendMessage || "Não foi possível atualizar o carrinho.";

  throw new CartRequestError(message, response.status);
}

export async function getCart(): Promise<Cart> {
  return cartRequest("/api/cart", { cache: "no-store" });
}

export async function addCartItem(productId: string, quantity = 1): Promise<Cart> {
  return cartRequest("/api/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, quantity }),
  });
}

export async function updateCartItem(productId: string, quantity: number): Promise<Cart> {
  return cartRequest(`/api/cart/items/${encodeURIComponent(productId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItem(productId: string): Promise<Cart> {
  return cartRequest(`/api/cart/items/${encodeURIComponent(productId)}`, { method: "DELETE" });
}
