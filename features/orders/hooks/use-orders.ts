"use client";

import { useQuery } from "@tanstack/react-query";
import { getOrder, getOrders } from "../services/orders.service";

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: () => getOrders(),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ["orders", id],
    queryFn: () => getOrder(id),
    enabled: Boolean(id),
    staleTime: 30 * 1000,
  });
}
