"use client";

import { useQuery } from "@tanstack/react-query";
import { getOrders } from "../services/orders.service";

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: getOrders,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
