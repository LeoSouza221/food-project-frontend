import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const authenticatedFetch = vi.hoisted(() => vi.fn());
vi.mock("@/lib/client-session", () => ({ authenticatedFetch }));

import { addCartItem, getCart } from "./cart.service";

beforeEach(() => {
  authenticatedFetch.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("cart service", () => {
  it("reads server-calculated cart totals through the customer session", async () => {
    const cart = { items: [], total: 0 };
    authenticatedFetch.mockResolvedValue(Response.json({ cart }));

    await expect(getCart()).resolves.toEqual(cart);

    expect(authenticatedFetch).toHaveBeenCalledWith(
      "/api/cart",
      { cache: "no-store" },
      "/login",
    );
  });

  it("adds a product using only its ID and quantity", async () => {
    const cart = { items: [], total: 0 };
    authenticatedFetch.mockResolvedValue(Response.json({ cart }));

    await expect(addCartItem("product-id")).resolves.toEqual(cart);

    expect(authenticatedFetch).toHaveBeenCalledWith(
      "/api/cart/items",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ productId: "product-id", quantity: 1 }),
      }),
      "/login",
    );
  });

  it("adds the selected product quantity", async () => {
    const cart = { items: [], total: 0 };
    authenticatedFetch.mockResolvedValue(Response.json({ cart }));

    await expect(addCartItem("product-id", 4)).resolves.toEqual(cart);

    expect(authenticatedFetch).toHaveBeenCalledWith(
      "/api/cart/items",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ productId: "product-id", quantity: 4 }),
      }),
      "/login",
    );
  });

  it("surfaces the backend quantity limit as a typed request error", async () => {
    authenticatedFetch.mockResolvedValue(
      Response.json({ error: "Cart item quantity limit exceeded" }, { status: 409 }),
    );

    await expect(addCartItem("product-id")).rejects.toMatchObject({
      name: "CartRequestError",
      status: 409,
    });
  });
});
