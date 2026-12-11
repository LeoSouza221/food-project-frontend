"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Cart, GetCartResponse } from "../types/cart";
import {
  addCartItem,
  removeCartItem,
  updateCartItem,
} from "../services/cart.service";

function useCartMutation<TInput>(mutationFn: (input: TInput) => Promise<Cart>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: async (cart) => {
      queryClient.setQueryData<GetCartResponse>(["cart"], { cart });
      await queryClient.invalidateQueries({ queryKey: ["orders", "preview"] });
    },
  });
}

export function useAddCartItem() {
  return useCartMutation(
    ({ productId, quantity }: { productId: string; quantity: number }) =>
      addCartItem(productId, quantity),
  );
}

export function useUpdateCartItem() {
  return useCartMutation(
    ({ productId, quantity }: { productId: string; quantity: number }) =>
      updateCartItem(productId, quantity),
  );
}

export function useRemoveCartItem() {
  return useCartMutation((productId: string) => removeCartItem(productId));
}
