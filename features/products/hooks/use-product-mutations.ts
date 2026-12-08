"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteProduct, updateProduct } from "../services/products.service";

export function useProductMutations() {
  const queryClient = useQueryClient();
  const refreshProducts = async () => {
    await queryClient.invalidateQueries({ queryKey: ["products"] });
  };

  const update = useMutation({
    mutationFn: ({ id, updates }: {
      id: string;
      updates: Parameters<typeof updateProduct>[1];
    }) => updateProduct(id, updates),
    onSuccess: refreshProducts,
  });

  const remove = useMutation({
    mutationFn: deleteProduct,
    onSuccess: refreshProducts,
  });

  return { update, remove };
}
