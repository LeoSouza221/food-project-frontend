import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const authenticatedFetch = vi.hoisted(() => vi.fn());
vi.mock("@/lib/client-session", () => ({ authenticatedFetch }));

import { createOrder, previewOrder } from "./orders.service";

beforeEach(() => {
  authenticatedFetch.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("customer order service", () => {
  it("requests a server-calculated preview for the selected fulfillment type", async () => {
    const preview = { items: [], subtotal: 10, deliveryFee: 4, total: 14 };
    authenticatedFetch.mockResolvedValue(Response.json({ preview }));

    await expect(previewOrder("delivery")).resolves.toEqual(preview);

    expect(authenticatedFetch).toHaveBeenCalledWith(
      "/api/orders/preview",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ fulfillmentType: "delivery" }),
      }),
      "/login",
    );
  });

  it("creates an order without sending client-calculated financial values", async () => {
    const order = { id: "order-id", total: 14 };
    const input = {
      fulfillmentType: "delivery" as const,
      deliveryAddress: {
        street: "Rua A",
        number: "1",
        neighborhood: "Centro",
        city: "Curitiba",
        state: "PR",
      },
    };
    authenticatedFetch.mockResolvedValue(Response.json({ order }, { status: 201 }));

    await expect(createOrder(input)).resolves.toEqual(order);

    expect(authenticatedFetch).toHaveBeenCalledWith(
      "/api/orders",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(input),
      }),
      "/login",
    );
  });
});
