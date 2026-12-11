"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createOrder } from "../services/orders.service";
import type { CreateOrderInput } from "../types/order";
import type { GetCartResponse } from "@/features/cart/types/cart";

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateOrderInput) => createOrder(input),
    onSuccess: async () => {
      queryClient.setQueryData<GetCartResponse>(["cart"], {
        cart: { items: [], total: 0 },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["cart"] }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
      ]);
    },
  });
}
