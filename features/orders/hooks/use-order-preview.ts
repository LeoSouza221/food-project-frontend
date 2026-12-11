"use client";

import { useQuery } from "@tanstack/react-query";
import type { Cart } from "@/features/cart/types/cart";
import type { OrderFulfillmentType } from "../types/order";
import { previewOrder } from "../services/orders.service";

export function useOrderPreview(
  fulfillmentType: OrderFulfillmentType,
  cart?: Cart,
) {
  return useQuery({
    queryKey: [
      "orders",
      "preview",
      fulfillmentType,
      cart?.items.map((item) => [item.productId, item.quantity]),
    ],
    queryFn: () => previewOrder(fulfillmentType),
    enabled: Boolean(cart?.items.length),
    retry: false,
  });
}
