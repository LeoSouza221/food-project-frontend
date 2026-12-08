"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateOrderStatus } from "../services/orders.service";
import type { OrderStatus } from "../types/order";

export function useOrderMutations() {
  const queryClient = useQueryClient();

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateOrderStatus(id, status),
    onSuccess: async (order) => {
      queryClient.setQueryData(["orders", order.id], order);
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return { updateStatus };
}
