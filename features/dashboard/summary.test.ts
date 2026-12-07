import { describe, expect, it } from "vitest";
import type { Order, OrderStatus } from "../orders/types/order";
import { summarizeOrders } from "./summary";

const order = (id: string, status: OrderStatus): Order => ({
  id,
  userId: "customer",
  status,
  fulfillmentType: "pickup",
  deliveryAddress: null,
  subtotal: 10,
  deliveryFee: 0,
  total: 10,
  notes: null,
  createdAt: "2026-01-01T10:00:00Z",
  updatedAt: "2026-01-01T10:00:00Z",
  items: [],
});

describe("summarizeOrders", () => {
  it("counts pending and active orders and keeps the five most recent in backend order", () => {
    const orders = [
      order("1", "pending"),
      order("2", "confirmed"),
      order("3", "preparing"),
      order("4", "ready"),
      order("5", "completed"),
      order("6", "cancelled"),
    ];

    expect(summarizeOrders(orders)).toEqual({
      total: 6,
      pending: 1,
      inProgress: 3,
      recent: orders.slice(0, 5),
    });
  });

  it("handles an empty order list", () => {
    expect(summarizeOrders([])).toEqual({ total: 0, pending: 0, inProgress: 0, recent: [] });
  });
});
